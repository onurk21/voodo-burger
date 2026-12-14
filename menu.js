(function () {
  "use strict";

  function dish(name, price, description = "", amount = "", details = description) {
    const prices = Array.isArray(price)
      ? price.map(([size, value]) => ({ amount: size, value }))
      : [{ amount, value: price }];
    return { name, description, details, prices };
  }

  const voodoDetails = "Kibrit patates ve granül soğan. Mozzarella, cheddar peyniri ve cheddar sos, hardal, BBQ ve sweet chili sosla tamamlanıyor.";
  const mexicoDetails = "Jalapeño ve acı sos, mozzarella ve cheddar sosla bir arada. Akdeniz yeşillikleri, turşu ve özel sos eşlik ediyor.";
  const smurfDetails = "Mantar, köz biber ve karamelize soğan. Mozzarella, cheddar sos, Akdeniz yeşillikleri, turşu ve özel sosla servis edilir.";
  const crispyDetails = "Dana jambon, kibrit patates, sweet chili sos, mozzarella ve cheddar sos. Yeşillik, turşu ve özel sosla.";

  window.VoodoMenu = [
    {
      label: "Dana Burger",
      instagram: "https://www.instagram.com/stories/highlights/18080722334589712/",
      photo: "assets/ig/kibrit.webp",
      alt: "Voodo Burger mutfağından kibrit patatesli burger",
      caption: "KİBRİT PATATESLİ",
      items: [
        dish("Voodo Burger", 580, "Kibrit patates, cheddar, mozzarella ve soğan. Hardal, BBQ ve sweet chili sosla.", "100 g dana köfte", voodoDetails),
        dish("Mexico Burger", 560, "Jalapeño, acı sos, mozzarella, cheddar sos, turşu ve yeşillik.", "100 g dana köfte", mexicoDetails),
        dish("Classic Burger", 490, "Domates, turşu, Akdeniz yeşillikleri ve özel sos.", "100 g dana köfte", "Domates, turşu ve Akdeniz yeşillikleri, ketçap ve özel dip sosla."),
        dish("Cheeseburger", 500, "Cheddar, cheddar sos, taze domates, turşu ve yeşillik.", "100 g dana köfte", "Cheddar peyniri ve cheddar sos. Domates, turşu ve yeşilliklere Voodo’nun özel sosu eşlik ediyor."),
        dish("Mushroom Burger", 550, "Trüf sos, karamelize soğan ve mozzarella.", "100 g dana köfte", "Trüf sos ve mozzarella. Karamelize soğanla birlikte granül soğan da kullanılıyor."),
        dish("BBQ Deluxe Burger", 580, "Dana jambon, soğan halkası, mozzarella ve cheddar. Hardal ve BBQ sosla.", "100 g dana köfte", "Dana jambon, soğan halkası, granül soğan, mozzarella ve cheddar. Akdeniz yeşillikleri ve turşunun yanında özel sos, cheddar sos, hardal ve BBQ sos var."),
        dish("Trible Bomb Burger", 700, "Dana jambon, cheddar, mozzarella, BBQ sos ve hardal.", "300 g dana köfte", "Dana jambon, mozzarella, cheddar peyniri ve cheddar sos. Granül soğan, BBQ sos ve hardalla."),
        dish("Smurf Burger", 580, "Köz biber, mantar, karamelize soğan, mozzarella ve cheddar sos.", "100 g dana köfte", smurfDetails),
        dish("Devil Burger", 760, "Dana köfte ve kızarmış tavuk bir arada. Çift peynir, soğan ve BBQ sos.", "200 g dana köfte + 200 g kızarmış tavuk", "Dana köfte ve kızarmış tavuk, soğan, cheddar peyniri ve mozzarella. Özel dip sos, cheddar sos, BBQ ve hardalla."),
        dish("Onion Burger", 560, "Dilim soğan, dana jambon, çift peynir, turşu ve BBQ sos.", "100 g dana köfte", "Dilim soğan ve granül soğan, dana jambon ve çift peynir. Akdeniz yeşillikleri, turşu, özel sos, cheddar sos, hardal ve BBQ sosla."),
        dish("Bacon Burger", 580, "Dana jambon, dana bacon, cheddar ve hardal sosu.", "100 g dana köfte", "Dana jambon, dana bacon ve cheddar. Yeşillik, turşu, granül soğan, cheddar sos, hardal, BBQ ve özel sosla."),
        dish("Crispy Matchs Burger", 580, "Kibrit patates, dana jambon, turşu, sweet chili sos ve mozzarella.", "100 g dana köfte", crispyDetails)
      ]
    },
    {
      label: "Tavuk Burger",
      instagram: "https://www.instagram.com/stories/highlights/17917411551267639/",
      photo: "assets/ig/tavuk.webp",
      alt: "Voodo Burger’in mutfağından çıtır tavuklu burger",
      caption: "ÇITIR TAVUK",
      items: [
        dish("Chicken Burger", 410, "Çıtır tavuk, yeşillik, turşu, domates, cheddar ve özel sos.", "130 g pane tavuk", "Çıtır tavuk, cheddar peyniri ve cheddar sos. Yeşillik, turşu, domates ve özel sosla servis edilir."),
        dish("Chicken Voodo Burger", 470, "Kibrit patates, iki peynir, BBQ ve sweet chili sos.", "130 g pane tavuk", voodoDetails),
        dish("Chicken BBQ Deluxe Burger", 470, "Soğan halkası, dana jambon, iki peynir ve BBQ sos.", "130 g pane tavuk", "Soğan halkası, granül soğan, dana jambon ve iki peynir. Akdeniz yeşillikleri, turşu, özel sos, cheddar sos, hardal ve BBQ sosla."),
        dish("Double Chicken Burger", 530, "Çift çıtır tavuk, turşu, cheddar ve mozzarella.", "260 g pane tavuk", "Çift çıtır tavukla turşu, cheddar peyniri ve mozzarella. Özel sos ve cheddar sosla."),
        dish("Chicken Mexico Burger", 430, "Jalapeño, acı sos, turşu ve mozzarella.", "130 g pane tavuk", mexicoDetails),
        dish("Chicken Crispy Matchs", 470, "Dana jambon, kibrit patates, sweet chili sos ve mozzarella.", "130 g pane tavuk", crispyDetails),
        dish("Grilled Burger", 410, "Izgara tavuk, çift peynir, domates ve turşu.", "130 g ızgara tavuk", "Izgara tavuk, çift peynir, Akdeniz yeşillikleri, domates ve turşu. Özel sos ve cheddar sosla."),
        dish("Chicken Smurf Burger", 460, "Köz biber, mantar, karamelize soğan ve mozzarella.", "130 g pane tavuk", smurfDetails)
      ]
    },
    {
      label: "Steak Burger",
      photo: "assets/ig/izgara.webp",
      alt: "Voodo mutfağından ızgara çekimi",
      caption: "IZGARADAN",
      showSource: true,
      items: [
        dish("Steak Voodo Burger", 525, "Kibrit patates, cheddar, BBQ ve sweet chili sos.", "250 g antrikot", "Kibrit patates, cheddar ve granül soğan. Hardal, BBQ ve sweet chili sosla."),
        dish("Steak Burger", 485, "Karamelize soğan, mozzarella ve BBQ sos.", "250 g antrikot", "Karamelize soğan ve granül soğan, mozzarella, cheddar sos ve BBQ sos."),
        dish("Steak Mexico Burger", 495, "Jalapeño, acı sos ve cheddar sos.", "250 g antrikot"),
        dish("Steak Smurfs Burger", 495, "Mantar, köz biber, soğan ve mozzarella.", "250 g antrikot", "Mantar, köz biber, karamelize soğan ve mozzarella.")
      ]
    },
    {
      label: "Makarna",
      instagram: "https://www.instagram.com/stories/highlights/17989912682768034/",
      photo: "assets/ig/makarna.webp",
      alt: "Voodo mutfağından makarna servis fotoğrafı",
      caption: "MAKARNA",
      items: [
        dish("Köri Soslu Tavuklu Mantarlı Makarna", 360, "Köri soslu tavuk ve mantar.", "350 g"),
        dish("Pesto Soslu Penne", 360, "Pesto, krema ve kaşarla hazırlanan penne.", "350 g"),
        dish("Tavuklu Kremalı Mexico Makarna", 360, "Kremalı tavuk, jalapeño ve peri peri.", "350 g"),
        dish("Ton Balıklı Penne", 380, "Ton balığı, mısır ve kremalı sos.", "350 g"),
        dish("Kremalı Tavuklu Mantarlı Makarna", 360, "Krema sosunda tavuk ve mantar.", "350 g")
      ]
    },
    {
      label: "Salata",
      instagram: "https://www.instagram.com/stories/highlights/17990805584921393/",
      photo: "assets/ig/salata.webp",
      alt: "Voodo’nun mutfağından salata servis fotoğrafı",
      caption: "SALATA",
      items: [
        dish("Akdeniz Salata", 240, "Mozzarella, zeytin, mısır, havuç, salatalık ve çeri domates."),
        dish("Ton Balıklı Salata", 320, "Ton balığı, zeytin, mısır, havuç, salatalık ve çeri domates."),
        dish("Peynirli Salata", 280, "Beyaz peynir ve mozzarellalı salata."),
        dish("Tavuklu Salata", 290, "Izgara tavuk ve mozzarellalı salata.")
      ]
    },
    {
      label: "Atıştırmalık",
      instagram: "https://www.instagram.com/stories/highlights/18066046394255864/",
      photo: "assets/ig/atistirmalik.webp",
      alt: "Voodo’nun mutfağından atıştırmalık servis fotoğrafı",
      caption: "ATIŞTIRMALIK",
      items: [
        dish("Patates Kızartması", 140, "", "250 g"),
        dish("Nugget", [["8 adet", 190], ["12 adet", 310]]),
        dish("Crispy Stick", [["8 adet", 200], ["12 adet", 320]]),
        dish("Soğan Halkası", [["8 adet", 180], ["12 adet", 290]]),
        dish("Mozzarella Stick", [["8 adet", 190], ["12 adet", 300]])
      ]
    },
    {
      label: "İçecek ve Sos",
      photo: "assets/ig/sos.webp",
      alt: "Voodo’nun mutfağından kırmızı fonlu yemek fotoğrafı",
      caption: "YANINDA",
      items: [
        dish("Şalgam", 60, "Acısız."),
        dish("Ayran", 60, "", "29 cl"),
        dish("Coca-Cola", 100, "", "33 cl"),
        dish("Coca-Cola Zero Sugar", 100, "Şekersiz kola.", "33 cl"),
        dish("Pepsi", 100, "", "33 cl"),
        dish("Fanta", 100, "Portakal aromalı gazlı içecek.", "33 cl"),
        dish("Fuse Tea Karpuz", 100, "Karpuz aromalı soğuk çay.", "33 cl"),
        dish("Fuse Tea Mango", 100, "Mango aromalı soğuk çay.", "33 cl"),
        dish("Ketçap", 8),
        dish("Mayonez", 8)
      ]
    }
  ];
})();
