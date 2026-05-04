import Constants from "expo-constants";
import { useRef, useState } from "react";
import {
  ActivityIndicator,
  Share,
  StyleSheet,
  TouchableOpacity,
  View,
} from "react-native";
import { SafeAreaView } from "react-native-safe-area-context";
import { WebView, type WebViewMessageEvent } from "react-native-webview";

const SITE_URL =
  (Constants.expoConfig?.extra?.siteUrl as string | undefined) ??
  "https://pixelcrewlabs.com";

const INJECTED_JS = `
  (function () {
    // Bridge: any element with [data-share] or window.pcl?.share() can call into native share.
    function attachShareBridge() {
      document.addEventListener('click', function (e) {
        var el = e.target.closest('[data-share]');
        if (!el) return;
        e.preventDefault();
        var payload = {
          type: 'share',
          url: el.getAttribute('data-share-url') || window.location.href,
          title: el.getAttribute('data-share-title') || document.title,
          message: el.getAttribute('data-share-message') || '',
        };
        if (window.ReactNativeWebView && window.ReactNativeWebView.postMessage) {
          window.ReactNativeWebView.postMessage(JSON.stringify(payload));
        }
      }, true);
    }
    if (document.readyState === 'loading') {
      document.addEventListener('DOMContentLoaded', attachShareBridge);
    } else {
      attachShareBridge();
    }
    // Tell the page it's running inside the native shell.
    window.pcl = window.pcl || {};
    window.pcl.platform = 'native';
  })();
  true;
`;

export default function Home() {
  const webRef = useRef<WebView>(null);
  const [loading, setLoading] = useState(true);

  function onMessage(event: WebViewMessageEvent) {
    try {
      const data = JSON.parse(event.nativeEvent.data) as {
        type?: string;
        url?: string;
        title?: string;
        message?: string;
      };
      if (data.type === "share" && data.url) {
        Share.share({
          url: data.url,
          title: data.title,
          message: data.message ? `${data.message}\n${data.url}` : data.url,
        }).catch(() => {
          // user cancelled — no-op
        });
      }
    } catch {
      // bad JSON — ignore
    }
  }

  return (
    <SafeAreaView style={styles.root} edges={["top", "left", "right"]}>
      <WebView
        ref={webRef}
        source={{ uri: SITE_URL }}
        injectedJavaScript={INJECTED_JS}
        onMessage={onMessage}
        onLoadEnd={() => setLoading(false)}
        startInLoadingState
        allowsBackForwardNavigationGestures
        decelerationRate="normal"
        pullToRefreshEnabled
        sharedCookiesEnabled
        thirdPartyCookiesEnabled
        style={styles.web}
      />
      {loading && (
        <View style={styles.loader} pointerEvents="none">
          <ActivityIndicator size="large" color="#FFFFFF" />
        </View>
      )}
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  root: { flex: 1, backgroundColor: "#0E1424" },
  web: { flex: 1, backgroundColor: "#0E1424" },
  loader: {
    position: "absolute",
    inset: 0 as unknown as number,
    alignItems: "center",
    justifyContent: "center",
    backgroundColor: "#0E1424",
  },
});
