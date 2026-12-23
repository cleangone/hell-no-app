<template>
   <span class="text-left">
      <TextButtonTight text="Edit Account"    @click="emit(Emit.DONE)"       class="mr-3"/>
      <TextButtonTight text="Upload Image"    @click="showUploadDialog=true" class="mr-3"/>
      <TextButtonTight text="Add item images" @click="addItemImages()"/>
   </span>
   <CropImage v-if="showCrop" :imageToCrop="imageToCrop" :cropImageType="cropImageType" 
      :uploadHandler="imageHandler" :uploadContext="uploadContext" @done="showCrop=false"/>
   <v-data-table v-else :headers="headers" :items="userImages" item-key="id">
       <template v-slot:item.image="{ item }">
         <img :src="item.thumbUrl" height="75" :class="imageMgr.isUserImage(item) ? 'image-circle' : ''"/>
      </template>
      <template v-slot:item.active="{ item }" >
         <div width="100%" class="d-flex justify-center">
            <v-checkbox v-model="item.active" @change="updateActive(item)" class="mt-5"/>
         </div>
      </template>
      <template v-slot:item.cropActions="{ item }">
         <div v-if="imageMgr.isUploadImage(item)" class="d-flex flex-column">
            <TextButtonTight text="avatar crop" @click="cropImage(item, ImageType.USER)"/>
         </div>
      </template>
      <template v-slot:item.actions="{ item }">
         <DeleteButton @click="deleteImage(item)"/>
      </template>
   </v-data-table>

   <v-dialog v-model="showUploadDialog" width="auto">
      <UploadImage :uploadHandler="imageHandler":uploadContext="uploadContext" @done="showUploadDialog=false"/>
   </v-dialog>
</template>

<script setup>
   import { computed, ref } from 'vue'
   import { useUserStore } from '@/stores/userStore'
   import { useItemStore } from '@/stores/itemStore'
   import { useImageMgr }  from '@/stores/image/imageMgr'
   import { useUserImageHandler } from '@/stores/image/userImageHandler'
   import CropImage        from '@/components/image/CropImage.vue'
   import UploadImage      from '@/components/image/UploadImage.vue'
   import DeleteButton     from '@/components/util/DeleteButton.vue'
   import TextButtonTight  from '@/components/util/TextButtonTight.vue'
   import { Emit, ImageType } from '@/utils/constants'

   const emit = defineEmits([Emit.DONE])

   const userStore    = useUserStore()
   const itemStore    = useItemStore()
   const imageMgr     = useImageMgr()
   const imageHandler = useUserImageHandler()
   const showCrop  = ref(false)
   const imageToCrop = ref(null)
   const cropImageType = ref("")
   const showUploadDialog = ref(false)
   
   const headers = [
      { title: '',       key: 'image',       align: 'center', sortable: false },
      { title: 'Type',   value: 'imageType', align: 'center' },
      { title: 'Active', key: 'active',      align: 'center', sortable: false },
      { title: "",       key: "cropActions" },
      { title: '',       key: 'actions',     align: 'center', sortable: false }
   ]

   // read from store so list is dynamically updated if image deleted
   const userImages = computed(() => userStore.user.images ? userStore.user.images : [])
   const uploadContext = computed(() => { return { uploadImageType:ImageType.UPLOAD }})
   
   const addItemImages = () => { 
      const images = [ ...userImages.value ]
      const currImageIds = images.map(image => image.id)
      for (const item of itemStore.myItems) {
         for (const imageSet of item.otherImages) {
            if (imageSet.imageType == ImageType.USER && !currImageIds.includes(imageSet.id))  {
               images.push({ ...imageSet, originItemId: item.id })
            }
         }
      }
      userStore.updateImages(images)
   }

   const updateActive = (imageSet) => { 
      const updatedImages = imageMgr.updateActiveImage(imageSet, userImages.value)
      userStore.updateImages(updatedImages) 
   }

   const cropImage = (imageSet, imageType) => {
      imageToCrop.value = imageSet
      cropImageType.value = imageType
      showCrop.value = true
   }
   
   const deleteImage = (imageSet) => { 
      userStore.removeImage(imageSet) 
      if (!imageSet.originItemId) { imageMgr.deleteImages(imageSet) }
   }
</script>

<style>
</style>