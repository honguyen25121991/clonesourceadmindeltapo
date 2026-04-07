package net.vietvangadmin

import android.app.Application
import com.facebook.react.ReactApplication
import com.facebook.react.ReactHost
import com.facebook.react.ReactNativeHost
import com.facebook.react.ReactPackage
import com.facebook.react.shell.MainReactPackage
import com.facebook.soloader.SoLoader
import com.facebook.react.soloader.OpenSourceMergedSoMapping
class MainApplication : Application(), ReactApplication {
 
  override val reactNativeHost: ReactNativeHost = object : ReactNativeHost(this) {
    override fun getUseDeveloperSupport(): Boolean = BuildConfig.DEBUG
 
    override fun getPackages(): List<ReactPackage> {
      return listOf(
        MainReactPackage()
        // Add other packages here if needed
      )
    }
 
    override fun getJSMainModuleName(): String = "index"
  }
 
  override fun onCreate() {
    super.onCreate()
     SoLoader.init(this, OpenSourceMergedSoMapping)
  }
}
