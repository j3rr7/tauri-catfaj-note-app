# THIS FILE IS AUTO-GENERATED. DO NOT MODIFY!!

# Copyright 2020-2023 Tauri Programme within The Commons Conservancy
# SPDX-License-Identifier: Apache-2.0
# SPDX-License-Identifier: MIT

-keep class com.catfaj.note.* {
  native <methods>;
}

-keep class com.catfaj.note.WryActivity {
  public <init>(...);

  void setWebView(com.catfaj.note.RustWebView);
  java.lang.Class getAppClass(...);
  java.lang.String getVersion();
}

-keep class com.catfaj.note.Ipc {
  public <init>(...);

  @android.webkit.JavascriptInterface public <methods>;
}

-keep class com.catfaj.note.RustWebView {
  public <init>(...);

  void loadUrlMainThread(...);
  void loadHTMLMainThread(...);
  void evalScript(...);
}

-keep class com.catfaj.note.RustWebChromeClient,com.catfaj.note.RustWebViewClient {
  public <init>(...);
}
