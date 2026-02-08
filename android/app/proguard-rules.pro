# Add project specific ProGuard rules here.
# React Native
-keep class com.facebook.hermes.unicode.** { *; }
-keep class com.facebook.jni.** { *; }

# Firebase
-keepattributes Signature
-keepattributes *Annotation*
-keepattributes EnclosingMethod
-keepattributes InnerClasses

# React Native Maps
-keep class com.airbnb.android.react.maps.** { *; }
