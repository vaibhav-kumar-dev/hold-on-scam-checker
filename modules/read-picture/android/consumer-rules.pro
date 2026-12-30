# ML Kit finds its parts by name and makes them with their empty constructor.
# The newest Android build tools remove constructors that nobody calls in code, so they have to be kept by name.
-keep class * implements com.google.firebase.components.ComponentRegistrar { <init>(); }
-keep class com.google.mlkit.** { *; }
-keep class com.google.android.gms.internal.mlkit_** { *; }
