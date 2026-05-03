package expo.modules.skdmnnative

import android.content.Context
import android.content.Intent
import android.content.pm.PackageManager
import android.graphics.Bitmap
import android.graphics.Canvas
import android.graphics.drawable.BitmapDrawable
import android.graphics.drawable.Drawable
import android.util.Base64
import java.io.ByteArrayOutputStream

object PackageQuery {
  private const val ICON_SIZE_PX = 96

  fun listLaunchableApps(context: Context): List<Map<String, Any?>> {
    val pm = context.packageManager
    val intent = Intent(Intent.ACTION_MAIN).apply {
      addCategory(Intent.CATEGORY_LAUNCHER)
    }
    val activities = pm.queryIntentActivities(intent, 0)
    return activities
      .asSequence()
      .map { it.activityInfo }
      .distinctBy { it.packageName }
      .map { info ->
        val label = try { info.loadLabel(pm).toString() } catch (_: Throwable) { info.packageName }
        val iconBase64 = try { drawableToBase64(info.loadIcon(pm)) } catch (_: Throwable) { null }
        mapOf(
          "packageName" to info.packageName,
          "label" to label,
          "iconBase64" to iconBase64,
        )
      }
      .sortedBy { (it["label"] as String).lowercase() }
      .toList()
  }

  fun launchPackage(context: Context, packageName: String): Boolean {
    val intent = context.packageManager.getLaunchIntentForPackage(packageName) ?: return false
    intent.addFlags(Intent.FLAG_ACTIVITY_NEW_TASK)
    return try {
      context.startActivity(intent)
      true
    } catch (_: Throwable) {
      false
    }
  }

  private fun drawableToBase64(drawable: Drawable): String {
    val bitmap = if (drawable is BitmapDrawable && drawable.bitmap != null) {
      Bitmap.createScaledBitmap(drawable.bitmap, ICON_SIZE_PX, ICON_SIZE_PX, true)
    } else {
      val w = drawable.intrinsicWidth.takeIf { it > 0 } ?: ICON_SIZE_PX
      val h = drawable.intrinsicHeight.takeIf { it > 0 } ?: ICON_SIZE_PX
      val bmp = Bitmap.createBitmap(w, h, Bitmap.Config.ARGB_8888)
      val canvas = Canvas(bmp)
      drawable.setBounds(0, 0, w, h)
      drawable.draw(canvas)
      Bitmap.createScaledBitmap(bmp, ICON_SIZE_PX, ICON_SIZE_PX, true)
    }
    val baos = ByteArrayOutputStream()
    bitmap.compress(Bitmap.CompressFormat.PNG, 100, baos)
    return Base64.encodeToString(baos.toByteArray(), Base64.NO_WRAP)
  }
}
