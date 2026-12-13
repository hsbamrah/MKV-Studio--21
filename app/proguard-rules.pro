# Keep Kotlinx Serialization models used for mkvmerge -J JSON parsing
-keepattributes *Annotation*, Signature, InnerClasses, EnclosingMethod
-dontnote kotlinx.serialization.AnnotationsKt
-dontwarn kotlinx.serialization.**
-keepclassmembers class kotlinx.serialization.json.** {
    *** Companion;
}
-keepclasseswithmembers class kotlinx.serialization.json.** {
    kotlinx.serialization.KSerializer serializer(...);
}
-keep,includedescriptorclasses class com.mkvstudio.android.data.model.**$$serializer { *; }
-keep class com.mkvstudio.android.data.model.** { *; }
-keep class com.mkvstudio.android.viewmodel.** { *; }
-keep class com.mkvstudio.android.service.** { *; }
