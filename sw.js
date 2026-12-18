/* Service worker cho app "Tiếng Anh giao tiếp trong lớp học"
   PHIEN_BAN doi theo noi dung index.html -> sua app la dien thoai tu lay ban moi. */
const PHIEN_BAN = "tav-31bee1c8";
const TEP = [
  "./",
  "./index.html",
  "./manifest.webmanifest",
  "./icon-180.png",
  "./icon-192.png",
  "./icon-512.png"
];

self.addEventListener("install", function(e){
  e.waitUntil(
    caches.open(PHIEN_BAN).then(function(kho){ return kho.addAll(TEP); })
          .then(function(){ return self.skipWaiting(); })
  );
});

self.addEventListener("activate", function(e){
  e.waitUntil(
    caches.keys().then(function(ds){
      return Promise.all(ds.map(function(ten){
        if(ten !== PHIEN_BAN){ return caches.delete(ten); }
      }));
    }).then(function(){ return self.clients.claim(); })
  );
});

self.addEventListener("fetch", function(e){
  var yc = e.request;
  if(yc.method !== "GET") return;
  if(new URL(yc.url).origin !== self.location.origin) return;

  if(yc.mode === "navigate"){
    /* Trang chinh: uu tien mang de chi luon thay ban moi nhat;
       mat mang thi lay ban da luu. */
    e.respondWith(
      fetch(yc).then(function(tl){
        var ban = tl.clone();
        caches.open(PHIEN_BAN).then(function(kho){ kho.put(yc, ban); });
        return tl;
      }).catch(function(){
        return caches.match(yc).then(function(c){ return c || caches.match("./index.html"); });
      })
    );
    return;
  }

  /* Anh, manifest...: lay ban da luu truoc cho nhanh. */
  e.respondWith(
    caches.match(yc).then(function(c){
      return c || fetch(yc).then(function(tl){
        var ban = tl.clone();
        caches.open(PHIEN_BAN).then(function(kho){ kho.put(yc, ban); });
        return tl;
      });
    })
  );
});
