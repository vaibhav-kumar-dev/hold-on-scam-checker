package expo.modules.readpicture

import android.content.Context
import android.graphics.BitmapFactory
import android.net.Uri
import android.util.Log
import com.google.mlkit.vision.common.InputImage
import com.google.mlkit.vision.text.TextRecognition
import com.google.mlkit.vision.text.latin.TextRecognizerOptions
import expo.modules.kotlin.Promise
import expo.modules.kotlin.exception.CodedException
import expo.modules.kotlin.exception.Exceptions
import expo.modules.kotlin.modules.Module
import expo.modules.kotlin.modules.ModuleDefinition

class ReadPictureModule : Module() {
  override fun definition() = ModuleDefinition {
    Name("ReadPicture")

    AsyncFunction("readText") { uri: String, promise: Promise ->
      val context = appContext.reactContext ?: throw Exceptions.ReactContextLost()
      // The log says why, but never what is in the picture.
      val failed = { error: Throwable ->
        Log.w("ReadPicture", "Could not read a picture (${uri.substringBefore(":").take(40)})", error)
        promise.reject(CodedException("ERR_READ_PICTURE", "The picture could not be read", error))
      }
      try {
        val reader = TextRecognition.getClient(TextRecognizerOptions.DEFAULT_OPTIONS)
        reader.process(open(context, uri))
          .addOnSuccessListener { found -> promise.resolve(found.textBlocks.joinToString("\n") { it.text }) }
          .addOnFailureListener { failed(it) }
          .addOnCompleteListener { reader.close() }
      } catch (error: Exception) {
        failed(error)
      }
    }
  }

  /** A picture from the gallery has an address. A picture that is part of the app only has a name in a release build. */
  private fun open(context: Context, uri: String): InputImage {
    val partOfTheApp = !uri.contains(":") || uri.startsWith("file:///android_res/")
    if (!partOfTheApp) return InputImage.fromFilePath(context, Uri.parse(uri))
    val name = uri.substringAfterLast("/").substringBefore(".")
    val id = listOf("drawable", "raw").firstNotNullOfOrNull { kind -> context.resources.getIdentifier(name, kind, context.packageName).takeIf { it != 0 } }
      ?: throw IllegalArgumentException("There is no picture called $name in the app")
    val asIs = BitmapFactory.Options().apply { inScaled = false }
    val picture = BitmapFactory.decodeResource(context.resources, id, asIs) ?: throw IllegalArgumentException("The picture $name could not be opened")
    return InputImage.fromBitmap(picture, 0)
  }
}
