<template>
<ion-page>
<ion-content :fullscreen="true">
   <Header>
      <template #left><BackButton/></template>
      <template #title>{{ showCamera ? Route.CAMERA.display : "Image Picker" }}</template>
      <template #right>
         <IconButton :icon="showCamera?'mdi-image':'mdi-camera'" @click="showCamera=!showCamera" size="med" class="admin-link"/>
      </template>
   </Header>

   <div class="photo-container ion-margin-bottom mx-5">
      <div v-if="currImage" class="position-relative">
         <ion-img :src="currImage.thumbUrl" alt="Captured photo"/>
         <div v-if="currImage.audioBlob" class="position-absolute bottom-0 right-0">
            <IconButton icon="mdi-volume-high" @click.stop="playAudio"   size="med" style="background-color:white" class="pa-1 mr-2 mb-2 admin-link"/>  
            <IconButton icon="mdi-volume-mute" @click.stop="deleteAudio" size="med" style="background-color:white" class="pa-1 mr-2 mb-2 admin-link"/> 
         </div>
      </div>
      <p v-else>No photo</p>
   </div>

   <div class="mt-5 mx-10 d-flex justify-center">
      <BlueBtn v-if="showCamera" text="Take Photo" @click="takePhoto" class="mr-5"/>
      <BlueBtn v-else text="Pick Photos" @click="pickPhotos" class="mr-5"/>
      <BlueBtn v-if="isRecording" text="Stop Recording" @click="stopAudioRecording"/>
      <BlueBtn v-else text="Record Audio" @click="startAudioRecording"/>
      <BlueBtn v-if="currImage" text="Upload" @click="addItem" :disabled="!canUpload" class="ml-5"/>
   </div>
   <div class="d-flex justify-center mt-5">
      <v-expansion-panels class="w-75">
         <v-expansion-panel>
            <v-expansion-panel-title>Gallery/Event/Visibility</v-expansion-panel-title>
            <v-expansion-panel-text>
               <div class="d-flex justify-left">
                  <v-select v-model="galleryId" label="Gallery" :items="galleryOptions" clearable density="compact" hide-details/>
               </div>
               <div class="mt-2 d-flex justify-left">
                  <v-select v-model="eventId" label="Event" :items="events" item-title="name" item-value="id" 
                     clearable :clear-value="null" density="compact" hide-details/>
               </div>
               <div class="mt-2 d-flex justify-left">
                  <v-select v-model="itemState" label="Visibility" :items="[State.PUBLIC, State.PRIVATE]" density="compact" hide-details/>
               </div>
            </v-expansion-panel-text>
         </v-expansion-panel>
      </v-expansion-panels>
   </div>
         
   <div v-if="status" class="mt-5 d-flex justify-center">{{ status }}</div>
   
   <v-row align-content="start" justify="space-around" density="compact" class="mt-5 mx-2 mb-2">
      <div v-for="(image, index) in localStore.savedPhotos" class="position-relative mb-2">
         <ion-img :src="image.thumbUrl" @click.stop="showImage(index)" :style="{ width:'95px' }"/>
         <div class="position-absolute bottom-0 right-0">
            <IconButton icon="mdi-close-circle" @click.stop="deleteImage(index)" size="med" style="background-color:white" class="admin-link mr-2 mb-2"/>  
         </div>
      </div>
   </v-row>
</ion-content>  
</ion-page>
</template>

<script setup>
   import { computed, ref } from 'vue'
   import { useWindowSize } from '@vueuse/core'
   import { onIonViewWillEnter } from '@ionic/vue'
   import { Capacitor } from '@capacitor/core'
   import { Camera, CameraResultType, CameraSource } from '@capacitor/camera'
   import { Filesystem, Directory } from '@capacitor/filesystem'
   import { storage } from '@/firebase'
   import { ref as storageRef } from 'firebase/storage'
   import { getDownloadURL, getMetadata, uploadBytesResumable } from 'firebase/storage'
   import { useUserStore }  from '@/stores/userStore'
   import { useItemStore }  from '@/stores/itemStore'
   import { useEventStore } from '@/stores/eventStore'
   import { useGalleryMgr } from '@/stores/galleryMgr'
   import { useImageMgr }   from '@/stores/image/imageMgr'
   import { useAudioMgr }   from '@/stores/audioMgr'
   import { useLocalStore } from '@/stores/localStore'
   import { useAddItemImageHandler } from '@/stores/image/addItemImageHandler'
   import BlueBtn       from '@/components/util/BlueBtn.vue'
   import BackButton    from '@/components/util/BackButton.vue'
   import Header        from '@/components/util/Header.vue'
   import IconButton    from '@/components/util/IconButton.vue'
   import { dateUuid } from '@/utils/utils'
   import { ImageType, ItemType, Route, State } from '@/utils/constants'
  
   const USER_CANCELLED = "User cancelled photos app"
   const { width: windowWidth } = useWindowSize()
   const userStore    = useUserStore()
   const itemStore    = useItemStore()   
   const eventStore   = useEventStore()   
   const galleryMgr   = useGalleryMgr()
   const imageMgr     = useImageMgr()
   const audioMgr     = useAudioMgr()
   const localStore   = useLocalStore()
   const imageHandler = useAddItemImageHandler()
   const showCamera   = ref(true)  
   const currImageIndex = ref(-1) 
   const canUpload    = ref(true)  
   const status       = ref("")  
   const isRecording  = ref(false)
   
   onIonViewWillEnter(() => {
      checkConnection()
      if (localStore.savedPhotos.length) { currImageIndex.value = 0 }
      else { takePhoto() }
   })

   const takePhoto = async () => {
      status.value = ""
      try {
         const cameraImage = await Camera.getPhoto({
            quality: 90,
            allowEditing: false,
            resultType: CameraResultType.Base64, 
            source: CameraSource.Camera  // Camera, Photos, Prompt
         })

         currImageIndex.value = await saveImage(cameraImage)
      } 
      catch (error) {
         if (error.errorMessage != USER_CANCELLED) { console.error('takePhoto error', error) }
      }
   }

   const pickPhotos = async () => {
      status.value = ""
      try {
         const result = await Camera.pickImages({ quality: 90, limit: 10 }) // limit is optional
         console.log("pickImages successful")
         await Promise.all(result.photos.map((photo) => savePickedPhoto(photo)))
      } 
      catch (error) {
         if (error.errorMessage != USER_CANCELLED) { 
            status.value = "Error selecting photos"
            console.error('pickPhotos error', error) 
         }
      }
      finally {
         currImageIndex.value = localStore.savedPhotos.length - 1
      }
   }

   const currImage = computed(() => currImageIndex.value == -1 ? null : localStore.savedPhotos[currImageIndex.value])

   const startAudioRecording = async () => {
      try {
         isRecording.value = true
         audioMgr.startRecording()
      } 
      catch (error) {
         isRecording.value = false
         console.error("Error recording", error)
      }
   }

   const stopAudioRecording = async () => {
      isRecording.value = false
      const audioBlob = await audioMgr.stopRecording()
      if (audioBlob) { currImage.value.audioBlob = audioBlob }
   }

   const playAudio   = () => { audioMgr.playAudio(currImage.value.audioBlob) } 
   const deleteAudio = () => { currImage.value.audioBlob = null }

   const galleryOptions = computed(() => galleryMgr.myGalleryOptions)
   const galleryId = computed({ 
      get() { return localStore.cameraGalleryId },
      set(id) { localStore.setCameraGalleryId(id) }
   })

   const events  = computed(() => eventStore.publicEvents)
   const eventId = computed({ 
      get() { return localStore.cameraEventId },
      set(id) { localStore.setCameraEventId(id) }
   })

   const itemState = computed({ 
      get() { return localStore.cameraItemState },
      set(state) { localStore.setCameraItemState(state) }
   })

   const showImage = (index) => { currImageIndex.value = index }
   
   const deleteImage = async (index) => { 
      const savedImage = localStore.savedPhotos[index]
      const fileToDelete = { directory: savedImage.fileDir, path: savedImage.filePath } 
      console.log("Deleting file", fileToDelete)
      try {
         await Filesystem.deleteFile(fileToDelete)
      } 
      catch (error) {
         console.warn('Error deleteing file', error)
      }

      // adjust currImageIndex
      if (index > 0) { currImageIndex.value = index - 1 }
      else if (localStore.savedPhotos.length > 1) { 
         // index == 0, and there is more than one saved image
         currImageIndex.value = 0 
      }
      else { currImageIndex.value = -1 }
      
      localStore.savedPhotos.splice(index, 1) 
      console.log("savedPhotos after deleteImage", localStore.savedPhotos)
   }

   const addItem = async () => {
      if (!currImage.value || !userStore.userId) {
         status.value = "Upload failed - no image"
         return
      }

      const imageSet = imageMgr.createImageSet(ImageType.PRIMARY, userStore.userId)
      const imageRef = storageRef(storage, imageSet.filePath)
      imageSet.dimensions = currImage.value.dimensions

      let audioSet = null
      if (currImage.value.audioBlob) {
         status.value = "Uploading Audio"
         audioSet = await audioMgr.uploadAudio(currImage.value.audioBlob)
      }

      console.log("Getting base64Image", currImage.value)
      let base64Image = null
      if (currImage.value.fileDir && currImage.value.filePath) {
         const fileToRead = { directory: currImage.value.fileDir, path: currImage.value.filePath }
         console.log("Reading file", fileToRead)
         const result = await Filesystem.readFile(fileToRead)
         console.log("Read result", result)
         base64Image = result.data
      }
      if (!base64Image) {
         status.value = "Upload failed - cannot retrieve saved image"
         return
      }
      
      const byteCharacters = atob(base64Image)
      const byteNumbers = new Array(byteCharacters.length)
      for (let i = 0; i < byteCharacters.length; i++) {
         byteNumbers[i] = byteCharacters.charCodeAt(i);
      }
      const byteArray = new Uint8Array(byteNumbers);
      const blob = new Blob([byteArray], { type: 'image/jpeg' });
      const uploadTask = uploadBytesResumable(imageRef, blob, { contentType: 'image/jpeg' })

      uploadTask.on('state_changed',
         (snapshot) => {
            if (snapshot.bytesTransferred && snapshot.totalBytes) {
               const progress = Math.floor((snapshot.bytesTransferred / snapshot.totalBytes) * 100)
               status.value = 'Upload ' + progress + '% done'
            }
         },
         (error) => {
            status.value = "Upload failed"
            console.log("Upload failed", error)
         },
         () => {
            console.log("successful upload")
            getDownloadURL(uploadTask.snapshot.ref).then((downloadURL) => {
               imageSet.url = downloadURL
               imageSet.thumbUrl = downloadURL
               imageSet.largeThumbUrl = downloadURL

               const item = {
                  id:     currImage.value.id,
                  name:   "photo",
                  state:  itemState.value,
                  type:   ItemType.SINGLE,
                  userId: userStore.userId,
                  primaryImage: imageSet,
               }

               if (audioSet?.url)   { item.primaryAudio = audioSet }
               if (galleryId.value) { item.galleryIds = [ galleryId.value ] }
               if (eventId.value)   { item.eventId = eventId.value }
               itemStore.setItem(item)

               if (eventId.value) { eventStore.addItemId(eventId.value, item.id) }

               status.value = "Photo uploaded"
               deleteImage(currImageIndex.value)
               console.log("waitForThumbUrls")
               imageMgr.waitForThumbUrls(imageSet, imageHandler,  { itemId:item.id })        
            })

            console.log("thumbnails done")
         }
      )
   }

   // return index of newly saved image
   const saveImage = async (cameraImage) => { 
      const imageId = dateUuid()
      const fileDir = Directory.Data
      const filePath = `saved-photos/${imageId}`
      
      const savedFile = await Filesystem.writeFile({
         directory: fileDir,
         path: filePath,
         data: cameraImage.base64String,
         recursive: true,
      })
      console.log("savedFile", savedFile)

      const base64Url = `data:image/${cameraImage.format};base64,${cameraImage.base64String}`
      const thumbContainer = await createThumb(base64Url) 
      localStore.savedPhotos.push({
         id:       imageId,
         dimensions: thumbContainer.imgDimensions,
         thumbUrl: thumbContainer.thumbUrl,
         fileDir,
         filePath
      })

      return localStore.savedPhotos.length - 1
   }

   const savePickedPhoto = async (photo) => {
      const imageId = dateUuid()
      const format = photo.format || 'jpeg'
      const fileDir = Directory.Data
      const filePath = `saved-photos/${imageId}.${format}`

      // Read the temporary picker file as base64 and write it into Directory.Data
      const readResult = await Filesystem.readFile({ path: photo.path })
      await Filesystem.writeFile({
         directory: fileDir,
         path: filePath,
         data: readResult.data,
         recursive: true,
      })

      const displaySrc = photo.webPath || Capacitor.convertFileSrc(photo.path)
      const thumbContainer = await createThumb(displaySrc)
      localStore.savedPhotos.push({
         id:       imageId,
         dimensions: thumbContainer.imgDimensions,
         thumbUrl: thumbContainer.thumbUrl,
         fileDir,
         filePath,
      })
   }

   async function checkConnection() {
      console.log("checkConnection")
      try {
         // attempt to fetch metadata to test the connection
         const testRef = storageRef(storage, "speakeasy-login.png") // known file
         await getMetadata(testRef)
         canUpload.value = true 
      } 
      catch (error) {
         if (error.code == 'storage/object-not-found') {  
            // should not happen, but still indicates connection exists
            console.log("checkConnection - online error", error.code)
            canUpload.value = true 
         } 
         else {
            console.log("checkConnection offline error", error.code)
            canUpload.value = false
         }
      }
   }

   const createThumb = (photoUrl) => {
      return new Promise((resolve, reject) => {
         const targetWidth = windowWidth.value
         const thumbQuality = 0.7
         const img = new Image()
         img.onload = () => {
            const origDimensions = {
               width:  img.naturalWidth  || img.width,
               height: img.naturalHeight || img.height,
            }

            const scale = Math.min(1, targetWidth / origDimensions.width)
            const thumbWidth  = Math.max(1, Math.round(origDimensions.width  * scale))
            const thumbHeight = Math.max(1, Math.round(origDimensions.height * scale))

            const canvas = document.createElement('canvas')
            canvas.width = thumbWidth
            canvas.height = thumbHeight

            const ctx = canvas.getContext('2d')
            if (!ctx) {
               reject(new Error('Could not get 2D canvas context'))
               return
            }

            ctx.drawImage(img, 0, 0, thumbWidth, thumbHeight)
            resolve({
               imgDimensions: origDimensions,
               thumbUrl: canvas.toDataURL('image/jpeg', thumbQuality),
            })
         }
         img.onerror = (err) => reject(err)
         img.src = photoUrl
      })
   }
</script>

<style>
.photo-container {
  display: flex;
  justify-content: center;
  align-items: center;
  min-height: 200px;
  border: 2px dashed #ccc;
  border-radius: 8px;
  overflow: hidden;
}
</style>
