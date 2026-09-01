package com.myapp.applock

import androidx.biometric.BiometricManager
import androidx.biometric.BiometricPrompt
import androidx.core.content.ContextCompat
import androidx.fragment.app.FragmentActivity
import com.facebook.react.bridge.Promise
import com.facebook.react.bridge.ReactApplicationContext
import com.facebook.react.bridge.ReactContextBaseJavaModule
import com.facebook.react.bridge.ReactMethod

class AppLockModule(private val reactContext: ReactApplicationContext) :
  ReactContextBaseJavaModule(reactContext) {

  override fun getName(): String = MODULE_NAME

  @ReactMethod
  fun authenticate(promise: Promise) {
    val activity = reactContext.currentActivity as? FragmentActivity
    if (activity == null) {
      promise.reject("NO_ACTIVITY", "Authentication requires an active screen")
      return
    }

    activity.runOnUiThread {
      val biometricManager = BiometricManager.from(activity)
      val authenticators =
        BiometricManager.Authenticators.BIOMETRIC_WEAK or
          BiometricManager.Authenticators.DEVICE_CREDENTIAL

      if (biometricManager.canAuthenticate(authenticators) != BiometricManager.BIOMETRIC_SUCCESS) {
        promise.reject(
          "AUTH_UNAVAILABLE",
          "Device security authentication is not available on this device"
        )
        return@runOnUiThread
      }

      val executor = ContextCompat.getMainExecutor(activity)
      val prompt = BiometricPrompt(
        activity,
        executor,
        object : BiometricPrompt.AuthenticationCallback() {
          override fun onAuthenticationSucceeded(result: BiometricPrompt.AuthenticationResult) {
            promise.resolve(true)
          }

          override fun onAuthenticationError(errorCode: Int, errString: CharSequence) {
            if (errorCode == BiometricPrompt.ERROR_NEGATIVE_BUTTON ||
              errorCode == BiometricPrompt.ERROR_USER_CANCELED ||
              errorCode == BiometricPrompt.ERROR_CANCELED ||
              errorCode == BiometricPrompt.ERROR_TIMEOUT ||
              errorCode == BiometricPrompt.ERROR_LOCKOUT ||
              errorCode == BiometricPrompt.ERROR_LOCKOUT_PERMANENT
            ) {
              promise.resolve(false)
              return
            }

            promise.reject("AUTH_ERROR", errString.toString())
          }

          override fun onAuthenticationFailed() {
            // Keep waiting for a valid biometric or device credential.
          }
        }
      )

      val promptInfo = BiometricPrompt.PromptInfo.Builder()
        .setTitle("Unlock NetGuard")
        .setSubtitle("Use fingerprint, face recognition, or your device PIN/password.")
        .setAllowedAuthenticators(authenticators)
        .build()

      prompt.authenticate(promptInfo)
    }
  }

  companion object {
    private const val MODULE_NAME = "AppLock"
  }
}