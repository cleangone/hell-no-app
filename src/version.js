/*
   New codebase for ionic capacitor app.  App will be too different from the pwa to maintain 
   in a branch and eventually pull to main.  Common code may eventually be pulled into 
   componenets/libraries, but that is probably more trouble than worth it because there are 
   divergences almost everywhere
*/
export const versions = [   
   ["v1.23.3", "12/29/26"], // Clean up non-XS MobileItem icons, preserve minScaling for xs pans in FullscreenItems
   ["v1.23.2", "12/28/26"], // Update FullscreenItems to scale based on width/height, downsize large images
   ["v1.23.1", "12/24/26"], // Clean up artist/year link color/centering, ExpandItems icon bgcolor 
   ["v1.22.0", "12/23/26"], // Show random galleries on HomeView if no recently updated gallery
   ["v1.21.0", "12/23/26"], // Update FullscreenItems to scale using entire large image
   ["v1.20.0", "12/22/26"], // Cleanup AccountView Account and tabs
   ["v1.19.1", "12/21/26"], // Add BackButton configurability for FullscreenItems close
   ["v1.19.0", "12/19/26"], // Merge Item/GalleryThumbConfig into ThumbSizeButton
   ["v1.18.0", "12/18/26"], // Refactor FullscreenItems header
                            // Remove swipe from MobileView - just have infinte scroll
   ["v1.17.0", "12/16/26"], // Add pinch-zoom
   ["v1.16.1", "12/10/26"], // Fix picked photo dimensions issue
   ["v1.16.0", "12/10/26"], // Add photo picker
   ["v1.15.2", "12/9/26"],  // Add event to Camera upload
   ["v1.15.1", "12/9/26"],  // Fix EventThumb CachedImage height, empty HorizontalDiv bug
   ["v1.15.0", "12/9/26"],  // Add events
   ["v1.14.2", "11/28/26"], // Add viewStoreVisibleItems.ungroupedItems
   ["v1.14.1", "11/28/26"], // Add prev/next thumbs to wide item view
   ["v1.14.0", "11/27/26"], // Initial mobile version of wide/group item view
   ["v1.13.1", "11/27/26"], // Refactor Back/IconButton
   ["v1.13.0", "11/27/26"], // Move show/hide child gallery icons to inside image
   ["v1.12.2", "11/26/26"], // Fix SwipeItem swipe to not not show any of bottom/scroll image 
   ["v1.12.1", "11/26/26"], // Fix empty wall at startup
   ["v1.12.0", "11/25/26"], // Re-enable dark mode
   ["v1.11.0", "11/24/26"], // Add ios login autofill
   ["v1.10.3", "11/23/26"], // Hold audio for each saved photos 
   ["v1.10.2", "11/22/26"], // Save every photo after taken
   ["v1.10.1", "11/21/26"], // Save images locally in capacitor/filesystem
   ["v1.10.0", "11/21/26"], // Initial CameraView saving images locally
   ["v1.9.0",  "11/20/26"], // Show CameraView in footer when user logged in
                            // Open CameraView to taking a photo if one isn't waiting for upload
   ["v1.8.1",  "11/19/26"], // Update hit/notificationAccess per Firebase auth/storage reversion
   ["v1.8.0",  "11/19/26"], // Update authMgr, item/userAccess as part of Firebase auth/storage reversion from 
                            // @capacitor-firebase back to @/firebase.  Issue exposed by CameraView unable to validate
                            // storage after the Firebase IOS app had to be deleted and recreated to change the bundleID
                            // for appStore upload.
                            // Add item galleryId, public/private selection to CameraView
                            // Display gallery.shortName for small thumbs
   ["v1.7.0",  "11/17/26"], // Add gallery select to CameraView
   ["v1.6.2",  "11/16/26"], // Add Camera keys to Info.plist
   ["v1.6.1",  "11/16/26"], // Working push notifications - updated appDelegate/google app info
   ["v1.6.0",  "11/15/26"], // Initial add of push notifications via firestore cloud messaging
   ["v1.5.1",  "11/14/26"], // Update Info.plist per appstoreconnect upload issue
   ["v1.5.0",  "11/13/26"], // Add icon to ItemArtistYear to play audio if present 
   ["v1.4.0",  "11/12/26"], // Add AboutView
   ["v1.3.0",  "11/12/26"], // Add version to Home
   ["v1.2.0",  "11/10/26"], // Add Audio, backend speech to text for photo name
   ["v1.1.0",  "11/7/26"],  // Add Camera
   ["v1.0.0",  "11/1/26"],  // Bump to 1.x per stable functionality
   ["v0.1.0",  "10/18/26"], // Revert Auth back to Capacitor/FB bridge because it's needed for Capacitor FB DB.  Had it
                            // previously but moved back to FB Auth SDK because bridge had a timing issue on login that
                            // caused permission errors on intial post/reply reads, which require auth. SDK Auth and Bridge
                            // DB worked in Simulator, but not physical phone, where post/reply reads never succeeded.
   ["v0.0.2",  "10/8/26"],  // Home/Galleries/ItemView ported, store/access added for native firebase integration
   ["v0.0.1",  "10/6/26"],  // Initial copy for ionic app dev
]
