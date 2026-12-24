<template>
   <HorizontalDiv :class="divClass">
      <div v-if="primaryArtist || year">
         <span v-if="primaryArtist" @click.stop="toArtist(primaryArtist)" :class="linkClass">{{ artistName(primaryArtist) }}</span>
         <span v-if="primaryArtist && year"> &bull; </span>
         <span v-if="year">{{ year }}</span>
      </div>
      <div v-if="audioUrl" class="ml-auto">
         <IconButton icon="mdi-volume-high" @click="playAudio" size="med" :class="linkClass"/>  
      </div>
   </HorizontalDiv>
   <div v-if="otherArtist">
      <span @click.stop="toArtist(otherArtist)" :class="linkClass">{{ artistName(otherArtist) }}</span>
      <template v-if="otherArtists.length>1">...</template> <!-- template does not add white space -->
   </div>
</template>

<script setup>
   import { computed } from 'vue'
   import { useIonRouter } from '@ionic/vue'
   import { useAudioMgr }  from '@/stores/audioMgr'
   import HorizontalDiv    from '../util/HorizontalDiv.vue'
   import IconButton       from '../util/IconButton.vue'
   import { Route } from '@/utils/constants'
   
   const props = defineProps({
      item: Object,
      showArtist: { type: Boolean, default: true },
      showYear:   { type: Boolean, default: true },
      isThumb: Boolean,
      isSm:    Boolean,
   })

   const ionRouter = useIonRouter()
   const audioMgr  = useAudioMgr()

   const primaryArtist = computed(() => props.showArtist && props.item.primaryArtist ? props.item.primaryArtist : null)
   const year          = computed(() => props.showYear   && props.item.yearCreated   ? props.item.yearCreated : null)
   const otherArtist   = computed(() => otherArtists.value.length ? otherArtists.value[0] : null)
   const otherArtists  = computed(() => props.showArtist && !props.isSm && props.item.otherArtists ? props.item.otherArtists : [])
   const divClass      = computed(() => props.isThumb ? "" : "w-100")
   const linkClass     = computed(() => props.isThumb ? "admin-link" : "nav-text")
   const audioUrl      = computed(() => props.item.primaryAudio?.url ?? null )
   
   const artistName = (artist) => { return props.isSm && artist.shortName ? artist.shortName : artist.fullName }
   const toArtist   = (artist) => { ionRouter.push(Route.ARTIST.url + artist.id) }
   const playAudio  = () => { audioMgr.playAudioUrl(audioUrl.value) } 
</script>

