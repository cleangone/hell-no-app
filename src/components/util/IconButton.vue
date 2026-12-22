<template>
   <v-btn :icon="icon" variant="text" :disabled="disabled" :size="btnSize" :slim="slim" 
      :style="bgColor ? { backgroundColor: bgColor } : undefined"
      :density="btnDensity" :class="buttonClass" class="icon-btn"/>
</template>

<script setup>
   import { computed } from 'vue'
   
   const props = defineProps({ icon:String, disabled:Boolean, 
      bgColor: { type: String, default: undefined },
      size:    { type: String, default: 'unrecognized' }, // x-small, small, default, large, x-large, any number (pixels)
      density: { type: String, default: 'default' },      // default, comfortable, compact
      xs: Boolean, sm: Boolean, med: Boolean, compact: Boolean, slim: Boolean,
      buttonClass: { type: String, default: '' },
    })  
   
   const btnSize    = computed(() => props.xs ? "x-small" : (props.sm ? "small" : (props.med ? "default" : props.size)))
   const btnDensity = computed(() => props.compact ? "compact" : props.density)
</script>