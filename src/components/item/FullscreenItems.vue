<template>
   <div class="fullscreen-container">
      <img v-if="backgroundImage" :src="backgroundImage.url" class="fullscreen-background-img"/>
      <transition name="pinch-fade">
         <div v-if="showPinchIcon" class="pinch-overlay">
            <v-icon icon="mdi-gesture-pinch" size="96" class="pinch-icon"/>
         </div>
      </transition>
      <div class="fullscreen-content">
         <!-- header -->
         <div ref="headerEle" class="text-center fullscreen-text ml-1">
            <v-row no-gutters class="d-flex align-center flex-nowrap width-100">
               <v-col :cols="viewMgr.isXs?'1':'2'" class="d-flex justify-start align-center flex-grow-0 flex-shrink-0">
                  <BackButton disableClick @click="$emit(Emit.DONE)"/>
               </v-col>
               <v-col class="d-flex justify-center align-center flex-grow-1 flex-shrink-0" style="min-width: 100px; max-width: 100%;">
                  <IconButton v-if="multipleItems" icon="mdi-chevron-left" @click="prev()" med compact class="mx-n1"/>
                  {{ currItem?.name }}
                  <IconButton v-if="multipleItems" icon="mdi-chevron-right" @click="next()" med compact class="mx-n1"/>
               </v-col>
               <v-col :cols="viewMgr.isXs?'1':'2'" class="d-flex justify-end align-center flex-grow-0 flex-shrink-0">
                  <span v-if="multipleItems && isPlaying && countdownDisplay && !viewMgr.isXs">{{ countdownDisplay }}</span>                  
                  <IconButton v-if="multipleItems && isPlaying" icon="mdi-pause" @click="pause()" med/>
                  <IconButton v-else-if="multipleItems" icon="mdi-play" @click="play()" med/>
               </v-col>              
            </v-row>
         </div>  
          <!-- image -->
         <div class="position-relative">
            <div class="fullscreen-slider">
               <div v-if="currItem" class="slider-wrapper" ref="slideEle" :class="transition" >
                  <div class="swipe-box h-100 w-100">
                     <transition name="slide">
                        <div :key="currItem.id" class="fullscreen-image-slide">
                           <img :src="currItem.primaryImage.url" draggable="false" :style="imgStyle"
                              @pointerdown="onPointerDown" @pointermove="onPointerMove"
                              @pointerup="onPointerUp" @pointercancel="onPointerUp"
                              class="zoomable-image"/>
                              <!-- @load="onImgLoad($event, currItem)"  -->
                        </div>
                     </transition>
                  </div>
               </div>
            </div>
            <div v-if="isPlaying && countdownDisplay && viewMgr.isXs" class="countdown-overlay fullscreen-text">
               {{ countdownDisplay }}    
            </div>
         </div>
      </div>
   </div>
</template>

<script setup>
   import { computed, onMounted, onUnmounted, ref, watch } from 'vue'
   import { createGesture } from '@ionic/vue'
   import { useWindowSize } from '@vueuse/core'
   import { useItemMgr }    from '@/stores/itemMgr'
   import { useViewStore }  from '@/stores/viewStore'
   import { useViewMgr }    from '@/stores/viewMgr'  
   import BackButton        from '@/components/util/BackButton.vue'
   import IconButton        from '@/components/util/IconButton.vue'
   import { Emit, SlideDirection } from '@/utils/constants'
   
   const props = defineProps({ 
      items:Object, item:Object, backgroundImage:Object, zoom:Boolean, play:Boolean })
   const emit = defineEmits([Emit.DONE])

   // max scale displays the full image, and min is a .xx pct that shrinks the image 
   // to where its width is the window width 
   const MAX_SCALE = 1

   const { width: windowWidth, height: windowHeight } = useWindowSize()
   const itemMgr     = useItemMgr()
   const viewStore   = useViewStore()
   const viewMgr     = useViewMgr()
   const items       = ref([])
   const itemIndex   = ref(0)
   const isPlaying   = ref(false)
   const transition  = ref(SlideDirection.LEFT)
   const timer       = ref(null)
   const timerCurrSeconds = ref(0) 
   const headerEle   = ref(null)
   const slideEle    = ref(null)
   const gesture     = ref(null)
   const scale       = ref(1)
   const minScale    = ref(.25)
   const lastScaleWasMin = ref(false)
   const pointerDown = ref(null)
   const panX        = ref(0)
   const panY        = ref(0)
   const isGesturing = ref(false)
   const activePointers = new Map()
   let initialPinchDist = 0
   let initialScale  = 1
   let lastPanPoint  = null
   const showPinchIcon = ref(false)

   onMounted(() => { 
      items.value = itemMgr.ungroupAndExtractItems(props.items)
      if (props.item) { itemIndex.value = getItemIndex() }
      if (props.play) { play() }

      if (!viewStore.pinchIconShown) {
         setTimeout(() => { 
            showPinchIcon.value = true
            viewStore.setPinchIconShown(true)
         }, 2000)
         setTimeout(() => { 
            showPinchIcon.value = false 
         }, 6000)
      }
   })

   onUnmounted(() => { 
      clearTimer() 
      if (gesture.value) { gesture.value.destroy() }
   })

   watch(slideEle, (ele) => {
      if (ele) {
         if (gesture.value) { gesture.value.destroy() }
         
         gesture.value = createGesture({
            el: ele,
            gestureName: 'swipe-x',
            direction: 'x',
            onEnd: (ev) => {
               // swipe to prev/next if image panned to either side edge or is at min scale
               if ((ev.currentX < 30 || ev.currentX > windowWidth.value - 30 || scale.value <= minScale.value) && activePointers.size < 2) {
                  const absX = Math.abs(ev.deltaX)
                  if (absX > 50) {
                     if (ev.deltaX > 0) { prev() }
                     else { next() }
                  }
               }
            }
         })
         gesture.value.enable(true)
      }
   }, { immediate: true })

   const imgStyle = computed(() => {
      const dimensions = displayDimensions.value
      const style = { width: `${dimensions.width}px`, height: `${dimensions.height}px` }
      // console.log("imgStyle", style)
      return {
         ...style,
         maxWidth: 'none', maxHeight: 'none',
         transform: `translate3d(${panX.value}px, ${panY.value}px, 0) scale(${scale.value})`,
         transition: isGesturing.value ? 'none' : 'transform 0.15s ease-out',
         willChange: isGesturing.value ? 'transform' : 'auto',
      }
   })

   const multipleItems = computed(() => items.value.length > 1)
   const currItem = computed(() => {
      const item = items.value.length ? items.value[itemIndex.value] : null      
      if (item) { viewMgr.addHit(item.linkId ? item.linkId : item.id) }
      return item
   })

   watch(currItem, () => {
         if (!displayDimensions.value) { return {} }
         const imgDimensions = displayDimensions.value
      
         // console.log("dimensions", currItem.value.name, imgDimensions)
         const headerHeight = headerEle.value.getBoundingClientRect().height
         const activeHeight = windowHeight.value - headerHeight
         // console.log("activeHeight", activeHeight)
         
         const minWidthScale  = Math.floor(windowWidth.value/imgDimensions.width * 100) / 100
         const minHeightScale = Math.floor(activeHeight/imgDimensions.height * 100) / 100
         minScale.value = Math.min(minWidthScale, minHeightScale)
         scale.value = viewMgr.isXs && !lastScaleWasMin? minScale.value * 1.75 : minScale.value
         // console.log("minScale - w, h, min", minWidthScale, minHeightScale, minScale.value)
         // console.log("scale", scale.value)
         
         panX.value = 0
         panY.value = 0
      }, { immediate: true }
   )

   // const onImgLoad = (ev, item) => {
   //    const img = ev.target
   //    if (img instanceof HTMLImageElement) {
   //       console.log(item.name + " onImgLoad dimensions:", {
   //          src: img.currentSrc || img.src,
   //          natural: `${img.naturalWidth} x ${img.naturalHeight}`,
   //          client:  `${img.clientWidth}  x ${img.clientHeight}`,
   //          dpr: window.devicePixelRatio,
   //          ratio: img.clientWidth ? (img.naturalWidth / img.clientWidth).toFixed(2) : 0,
   //       })
   //    }
   //    else {item.name + " img not an HTMLImageElement"}
   // }

   const MAX_EDGE_XS = 3000
   const MAX_EDGE    = 4500
   const displayDimensions = computed(() => {
      if (!currItem.value?.primaryImage?.dimensions) { return {} }
      
      const dimensions = { ...currItem.value?.primaryImage?.dimensions }
      console.log(`${currItem.value.name} original dimensions ${dimensions.width} x ${dimensions.height}`)
      const maxEdge = viewMgr.isXs ? MAX_EDGE_XS : MAX_EDGE
      const longestEdge = Math.max(dimensions.width, dimensions.height)   
      if (longestEdge > maxEdge) {
         if (dimensions.width > dimensions.height) {
            const displayScale = maxEdge / dimensions.width 
            dimensions.width = maxEdge
            dimensions.height = Math.round(dimensions.height * displayScale)
            console.log("Updated ")
         }
         else {
            const displayScale = maxEdge / dimensions.height 
            dimensions.height = maxEdge
            dimensions.width = Math.round(dimensions.width * displayScale)
         }
         console.log(`${currItem.value.name} updated dimensions ${dimensions.width} x ${dimensions.height}`)
      }

      return dimensions
   })

   const getItemIndex = () => { 
      console.log("getItemIndex")
      for (var i=0; i<items.value.length; i++) { 
         const item = items.value[i]
         const itemId = item.linkId ? item.linkId : item.id
         if (props.item.id == itemId) { return i } // will catch first child of a groupItem
      }
      return 0
   }

   const countdownDisplay = computed(() => {
      if (timerCurrSeconds.value && timerCurrSeconds.value <= 5) {
         let display = ""
         for (var i=0; i<timerCurrSeconds.value; i++) { 
            display += '. '
         }
         return display
      }
      else { return null }
   })

   const prev = () => { 
      isPlaying.value = false
      transition.value = SlideDirection.RIGHT
      itemIndex.value = itemIndex.value ? itemIndex.value -1 : items.value.length - 1 
   }
   const next = () => { 
      isPlaying.value = false
      advance()
   }
   const advance = () => { 
      transition.value = SlideDirection.LEFT 
      itemIndex.value = itemIndex.value == items.value.length - 1 ? 0 : itemIndex.value + 1 
   }

   const clearTimer = () => { 
      if (timer.value) { 
         clearInterval(timer.value) 
         timer.value = null
      }
   }

   const play = () => { 
      isPlaying.value = true 
      clearTimer() 
      timerCurrSeconds.value = 10

      timer.value = setInterval(() => {
         if (!isPlaying.value) return
         if (timerCurrSeconds.value > 1) { timerCurrSeconds.value -= 1 } 
         else {
            advance()
            timerCurrSeconds.value = 10 
         }
      }, 1000)
   }

   const pause = () => { 
      isPlaying.value = false 
      clearTimer() 
   }

   //
   // Pinch zoom
   //
   const onPointerDown = (ev) => {
      ev.currentTarget.setPointerCapture?.(ev.pointerId)
      activePointers.set(ev.pointerId, xyPoint(ev))
      isGesturing.value = true
      pointerDown.value = null

      // pts indicates if action is two finger zoom or one finger pan
      const pts = Array.from(activePointers.values())
      if (pts.length === 2) {
         initialPinchDist = getDistance(pts[0], pts[1])
         initialScale = scale.value
         lastPanPoint = null
      } 
      else if (pts.length === 1) {
         if (scale.value <= minScale.value) { pointerDown.value = xyPoint(ev) }
         if (scale.value <= MAX_SCALE) { lastPanPoint = xyPoint(ev) }
      }
   }

   const onPointerMove = (ev) => {
      if (!activePointers.has(ev.pointerId))  { return }
      activePointers.set(ev.pointerId, xyPoint(ev))

      const pts = Array.from(activePointers.values())
      if (pts.length === 2 && initialPinchDist > 0) {
         const dist = getDistance(pts[0], pts[1])
         const nextScale = Math.min(MAX_SCALE, Math.max(minScale.value, initialScale * (dist / initialPinchDist)))
         scale.value = nextScale
         if (nextScale === minScale.value) {
            lastScaleWasMin.value = true
            panX.value = 0
            panY.value = 0
         }
         else { lastScaleWasMin.value = false }
      } 
      else if (pts.length === 1 && scale.value <= MAX_SCALE && lastPanPoint) {
         panX.value += ev.clientX - lastPanPoint.x
         panY.value += ev.clientY - lastPanPoint.y
         lastPanPoint = xyPoint(ev)
      }
   }

   const onPointerUp = (ev) => {
      activePointers.delete(ev.pointerId)
      if (scale.value <= minScale.value && pointerDown.value) {
         const diff = { x: Math.abs(ev.clientX - pointerDown.value.x), y: Math.abs(ev.clientY - pointerDown.value.y) }
         if (diff.y > 100 && diff.y > diff.x) { emit(Emit.DONE) }
      }
      
      const pts = Array.from(activePointers.values())
      if (pts.length < 2) { initialPinchDist = 0 }

      if (pts.length === 1 && scale.value < MAX_SCALE) { lastPanPoint = pts[0] } 
      else { lastPanPoint = null}

      if (pts.length === 0) { 
         isGesturing.value = false 
         pointerDown.value = null
      }
   }
   
   const xyPoint = (ev) => { return { x: ev.clientX, y: ev.clientY } }
   const getDistance = (point1, point2) => Math.hypot(point2.x - point1.x, point2.y - point1.y)
</script>

<style scoped>
.fullscreen-container {
   position: relative;
   min-height: 100vh;
   background-color: black;
   overflow: hidden;
}
.fullscreen-background-img {
   position: absolute;
   top: 0;
   left: 0;
   width: 100%;
   height: 100%;
   object-fit: cover;
   object-position: top; 
   filter: brightness(0.10); 
   z-index: 0;
}

.pinch-overlay {
   position: absolute;
   inset: 0;
   display: flex;
   align-items: center;
   justify-content: center;
   pointer-events: none;
   z-index: 3;
}

.pinch-icon {
   background-color: rgba(255, 255, 255, 0.72);
   border-radius: 24px;
   padding: 36px;
   color: var(--color-link-dark);
}

.pinch-icon :deep(i),
.pinch-icon :deep(.v-icon__svg) {
   opacity: 0.8;
}

.pinch-fade-enter-active,
.pinch-fade-leave-active {
   transition: opacity 0.9s ease, transform 0.9s ease;
}

.pinch-fade-enter-from,
.pinch-fade-leave-to {
   opacity: 0;
   transform: scale(0.92);
}

.pinch-fade-enter-to,
.pinch-fade-leave-from {
   opacity: 1;
   transform: scale(1);
}

.fullscreen-content {
   position: relative;
   width: 100%;
   z-index: 1;
   padding-top: env(safe-area-inset-top, 0px);
}
.fullscreen-text {
   color: #F5F5F5  !important; /* vuetify grey-lighten-4 */
}
.fullscreen-text .v-btn {
   color: var(--c-link-light)  !important;
}

.countdown-overlay {
   position: absolute;
   top: 0;
   right: 0;
   width: 3.5em;
   text-align: right;
   line-height: 0.6;
   padding-bottom: 0.45em;
   background-color: black;
   z-index: 2;
   border-bottom-left-radius: 8px;
}

.fullscreen-slider {
  height: 95vh;
  width: 100%;
  overflow: hidden;
}
.slider-wrapper {
  position: relative;
  width: 100%;
  height: 100%;
  touch-action: pan-y; 
}
.fullscreen-image-slide {
  position: absolute;
  top: 0;
  left: 0;
  width: 100%;
  height: 100%;
  display: flex;
  align-items: center;
  justify-content: center;
}
.zoomable-image {
   max-width: 100%;
   max-height: 100%;
   width: auto;
   height: auto;
   object-fit: contain;
   transform-origin: center center;
   touch-action: none;
   user-select: none;
   -webkit-user-drag: none;
   will-change: transform;
}

.slide-enter-active,
.slide-leave-active {
  transition: transform 0.6s cubic-bezier(0.25, 0.8, 0.5, 1), opacity 0.6s ease;
  position: absolute;
  top: 0;
  left: 0;
  width: 100%;
}
.slide-left .slide-enter-from {
  transform: translateX(100%);
  opacity: 0;
}
.slide-left .slide-leave-to {
  transform: translateX(-100%);
  opacity: 0;
}
.slide-right .slide-enter-from {
  transform: translateX(-100%);
  opacity: 0;
}
.slide-right .slide-leave-to {
  transform: translateX(100%);
  opacity: 0;
}
</style>
