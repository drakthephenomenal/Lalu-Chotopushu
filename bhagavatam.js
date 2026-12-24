/* Srimad Bhagavatam (Bangla PDFs): skandha/chapter list, online reading, offline download.
   PDFs come from GitHub and are kept in their own cache, which app updates must not delete. */
(function () {
  'use strict';
  var INDEX = 'https://raw.githubusercontent.com/radhanamejapcounter-svg/mass-downloader/main/chapter-links.txt';
  // The other books sit in the Geeta folder of the same repo; the file number says which book.
  var GEETA = 'https://api.github.com/repos/radhanamejapcounter-svg/mass-downloader/contents/Geeta';
  var BOOKS = [
    { bn: 'শ্রীমদ্ভাগবতম্', hi: 'श्रीमद्भागवतम् (বাংলা)' },
    { bn: 'শ্রীমদ্ভগবদ্গীতা যথাযথ', hi: 'श्रीमद्भगवद्गीता यथारूप (বাংলা)', nums: [1, 21] },
    { bn: 'নামহট্ট পরিচয়', hi: 'नामहट्ट परिचय (বাংলা)', nums: [41, 42] },
    { bn: 'নিত্য প্রয়োজনীয় মন্ত্র', hi: 'नित्य आवश्यक मन्त्र (বাংলা)', nums: [43, 43] }
  ];
  // Hindi Mahapuran: two single-file volumes; skandhas and chapters come from the PDF bookmarks.
  var HINDI_INDEX = [[["प्रारम्भ",[["द्वितीय संस्करणका नम्र निवेदन",5],["चतुःश्लोकी भागवत",16],["श्रीमद्भागवत-माहात्म्य",17],["श्रीशुकदेवजीको नमस्कार",22],["श्रीमद्भागवतकी महिमा",24],["श्रीमद्भागवतकी पूजन-विधि तथा विनियोग, न्यास एवं ध्यान",26],["पूजन-मन्त्र",28],["प्रार्थना",33],["श्रीमद्भागवत-सप्ताहकी आवश्यक विधि",37],["सप्ताह-कथाके प्रारम्भमें संग्रहणीय सामग्रीकी सूची",53],["वन्दनम्",55],["श्रीमद्भागवतकी आरती",56]]],["श्रीमद्भागवतमाहात्म्य",[["१-देवर्षि नारदकी भक्तिसे भेंट",79],["२-भक्तिका दुःख दूर करनेके लिये नारदजीका उद्योग",92],["३-भक्तिके कष्टकी निवृत्ति",103],["४-गोकर्णोपाख्यान प्रारम्भ",114],["५-धुन्धुकारीको प्रेतयोनिकी प्राप्ति और उससे उद्धार",126],["६-सप्ताहयज्ञकी विधि",139]]],["प्रथम स्कन्ध",[["१-श्रीसूतजीसे शौनकादि ऋषियोंका प्रश्न",155],["२-भगवत्कथा और भगवद्भक्तिका माहात्म्य",161],["३-भगवान्के अवतारोंका वर्णन",168],["४-महर्षि व्यासका असंतोष",176],["५-भगवान्के यश-कीर्तनकी महिमा और देवर्षि नारदजीका पूर्वचरित्र",182],["६-नारदजीके पूर्वचरित्रका शेष भाग",190],["७-अश्वत्थामाद्वारा द्रौपदीके पुत्रोंका मारा जाना और अर्जुनके द्वारा अश्वत्थामाका मानमर्दन",197],["८-गर्भमें परीक्षित्की रक्षा, कुन्तीके द्वारा भगवान्की स्तुति और युधिष्ठिरका शोक",207],["९-युधिष्ठिरादिका भीष्मजीके पास जाना और भगवान् श्रीकृष्णकी स्तुति करते हुए भीष्मजीका प्राणत्याग करना",217],["१०-श्रीकृष्णका द्वारका-गमन",227],["११-द्वारकामें श्रीकृष्णका राजोचित स्वागत",234],["१२-परीक्षित्का जन्म",243],["१३-विदुरजीके उपदेशसे धृतराष्ट्र और गान्धारीका वनमें जाना",250],["१४-अपशकुन देखकर महाराज युधिष्ठिरका शंका करना और अर्जुनका द्वारकासे लौटना",261],["१५-कृष्णविरहव्यथित पाण्डवोंका परीक्षित्को राज्य देकर स्वर्ग सिधारना",268],["१६-परीक्षित्की दिग्विजय तथा धर्म और पृथ्वीका संवाद",279],["१७-महाराज परीक्षित्द्वारा कलियुगका दमन",287],["१८-राजा परीक्षित्को शृंगी ऋषिका शाप",296],["१९-परीक्षित्का अनशनव्रत और शुकदेवजीका आगमन",306]]],["द्वितीय स्कन्ध",[["१-ध्यान-विधि और भगवान्के विराट्स्वरूपका वर्णन",316],["२-भगवान्के स्थूल और सूक्ष्मरूपोंकी धारणा तथा क्रममुक्ति और सद्योमुक्तिका वर्णन",324],["३-कामनाओंके अनुसार विभिन्न देवताओंकी उपासना तथा भगवद्भक्तिके प्राधान्यका निरूपण",334],["४-राजाका सृष्टिविषयक प्रश्न और शुकदेवजीका कथारम्भ",339],["५-सृष्टि-वर्णन",345],["६-विराट्स्वरूपकी विभूतियोंका वर्णन",352],["७-भगवान्के लीलावतारोंकी कथा",360],["८-राजा परीक्षित्के विविध प्रश्न",375],["९-ब्रह्माजीका भगवद्धामदर्शन और भगवान्के द्वारा उन्हें चतुःश्लोकी भागवतका उपदेश",380],["१०-भागवतके दस लक्षण",389]]],["तृतीय स्कन्ध",[["१-उद्धव और विदुरकी भेंट",399],["२-उद्धवजीद्वारा भगवान्की बाललीलाओंका वर्णन",410],["३-भगवान्के अन्य लीलाचरित्रोंका वर्णन",417],["४-उद्धवजीसे विदा होकर विदुरजीका मैत्रेय ऋषिके पास जाना",423],["५-विदुरजीका प्रश्न और मैत्रेयजीका सृष्टिक्रम वर्णन",430],["६-विराट् शरीरकी उत्पत्ति",440],["७-विदुरजीके प्रश्न",446],["८-ब्रह्माजीकी उत्पत्ति",453],["९-ब्रह्माजीद्वारा भगवान्की स्तुति",461],["१०-दस प्रकारकी सृष्टिका वर्णन",470],["११-मन्वन्तरादि कालविभागका वर्णन",476],["१२-सृष्टिका विस्तार",484],["१३-वाराह-अवतारकी कथा",493],["१४-दितिका गर्भधारण",503],["१५-जय-विजयको सनकादिका शाप",512],["१६-जय-विजयका वैकुण्ठसे पतन",524],["१७-हिरण्यकशिपु और हिरण्याक्षका जन्म तथा हिरण्याक्षकी दिग्विजय",532],["१८-हिरण्याक्षके साथ वराहभगवान्का युद्ध",538],["१९-हिरण्याक्ष-वध",544],["२०-ब्रह्माजीकी रची हुई अनेक प्रकारकी सृष्टिका वर्णन",551],["२१-कर्दमजीकी तपस्या और भगवान्का वरदान",560],["२२-देवहूतिके साथ कर्दम प्रजापतिका विवाह",570],["२३-कर्दम और देवहूतिका विहार",577],["२४-श्रीकपिलदेवजीका जन्म",587],["२५-देवहूतिका प्रश्न तथा भगवान् कपिलद्वारा भक्तियोगकी महिमाका वर्णन",595],["२६-महदादि भिन्न-भिन्न तत्त्वोंकी उत्पत्तिका वर्णन",603],["२७-प्रकृति-पुरुषके विवेकसे मोक्ष-प्राप्तिका वर्णन",615],["२८-अष्टांगयोगकी विधि",620],["२९-भक्तिका मर्म और कालकी महिमा",630],["३०-देह-गेहमें आसक्त पुरुषोंकी अधोगतिका वर्णन",638],["३१-मनुष्ययोनिको प्राप्त हुए जीवकी गतिका वर्णन",644],["३२-धूममार्ग और अर्चिरादि मार्गसे जानेवालोंकी गतिका और भक्तियोगकी उत्कृष्टताका वर्णन",654],["३३-देवहूतिको तत्त्वज्ञान एवं मोक्षपदकी प्राप्ति",662]]],["चतुर्थ स्कन्ध",[["१-स्वायम्भुव-मनुकी कन्याओंके वंशका वर्णन",669],["२-भगवान् शिव और दक्ष प्रजापतिका मनोमालिन्य",680],["३-सतीका पिताके यहाँ यज्ञोत्सवमें जानेके लिये आग्रह करना",686],["४-सतीका अग्निप्रवेश",692],["५-वीरभद्रकृत दक्षयज्ञविध्वंस और दक्षवध",700],["६-ब्रह्मादि देवताओंका कैलास जाकर श्रीमहादेवजीको मनाना",706],["७-दक्षयज्ञकी पूर्ति",715],["८-ध्रुवका वन-गमन",730],["९-ध्रुवका वर पाकर घर लौटना",744],["१०-उत्तमका मारा जाना, ध्रुवका यक्षोंके साथ युद्ध",757],["११-स्वायम्भुव-मनुका ध्रुवजीको युद्ध बंद करनेके लिये समझाना",762],["१२-ध्रुवजीको कुबेरका वरदान और विष्णुलोककी प्राप्ति",769],["१३-ध्रुववंशका वर्णन, राजा अंगका चरित्र",778],["१४-राजा वेनकी कथा",786],["१५-महाराज पृथुका आविर्भाव और राज्याभिषेक",793],["१६-वंदीजनद्वारा महाराज पृथुकी स्तुति",798],["१७-महाराज पृथुका पृथ्वीपर कुपित होना और पृथ्वीके द्वारा उनकी स्तुति करना",803],["१८-पृथ्वी-दोहन",810],["१९-महाराज पृथुके सौ अश्वमेध यज्ञ",815],["२०-महाराज पृथुकी यज्ञशालामें श्रीविष्णुभगवान्का प्रादुर्भाव",822],["२१-महाराज पृथुका अपनी प्रजाको उपदेश",830],["२२-महाराज पृथुको सनकादिका उपदेश",840],["२३-राजा पृथुकी तपस्या और परलोकगमन",852],["२४-पृथुकी वंशपरम्परा और प्रचेताओंको भगवान् रुद्रका उपदेश",859],["२५-पुरंजनोपाख्यानका प्रारम्भ",873],["२६-राजा पुरंजनका शिकार खेलने वनमें जाना और रानीका कुपित होना",883],["२७-पुरंजनपुरीपर चण्डवेगकी चढ़ाई तथा कालकन्याका चरित्र",888],["२८-पुरंजनको स्त्रीयोनिकी प्राप्ति और अविज्ञातके उपदेशसे उसका मुक्त होना",893],["२९-पुरंजनोपाख्यानका तात्पर्य",904],["३०-प्रचेताओंको श्रीविष्णुभगवान्का वरदान",920],["३१-प्रचेताओंको श्रीनारदजीका उपदेश और उनका परमपद-लाभ",929]]],["पञ्चम स्कन्ध",[["१-प्रियव्रत-चरित्र",937],["२-आग्नीध्र-चरित्र",947],["३-राजा नाभिका चरित्र",953],["४-ऋषभदेवजीका राज्यशासन",958],["५-ऋषभजीका अपने पुत्रोंको उपदेश देना और स्वयं अवधूतवृत्ति ग्रहण करना",962],["६-ऋषभदेवजीका देहत्याग",971],["७-भरत-चरित्र",976],["८-भरतजीका मृगके मोहमें फँसकर मृगयोनिमें जन्म लेना",980],["९-भरतजीका ब्राह्मणकुलमें जन्म",986],["१०-जडभरत और राजा रहूगणकी भेंट",991],["११-राजा रहूगणको भरतजीका उपदेश",998],["१२-रहूगणका प्रश्न और भरतजीका समाधान",1003],["१३-भवाटवीका वर्णन और रहूगणका संशयनाश",1008],["१४-भवाटवीका स्पष्टीकरण",1015],["१५-भरतके वंशका वर्णन",1024],["१६-भुवनकोशका वर्णन",1028],["१७-गंगाजीका विवरण और भगवान् शंकरकृत संकर्षणदेवकी स्तुति",1033],["१८-भिन्न-भिन्न वर्षोंका वर्णन",1039],["१९-किम्पुरुष और भारतवर्षका वर्णन",1049],["२०-अन्य छः द्वीपों तथा लोकालोक-पर्वतका वर्णन",1057],["२१-सूर्यके रथ और उसकी गतिका वर्णन",1066],["२२-भिन्न-भिन्न ग्रहोंकी स्थिति और गतिका वर्णन",1070],["२३-शिशुमारचक्रका वर्णन",1074],["२४-राहु आदिकी स्थिति, अतलादि नीचेके लोकोंका वर्णन",1077],["२५-श्रीसङ्कर्षणदेवका विवरण और स्तुति",1085],["२६-नरकोंकी विभिन्न गतियोंका वर्णन",1089]]],["षष्ठ स्कन्ध",[["१-अजामिलोपाख्यानका प्रारम्भ",1099],["२-विष्णुदूतोंद्वारा भागवतधर्म-निरूपण और अजामिलका परमधामगमन",1112],["३-यम और यमदूतोंका संवाद",1126],["४-दक्षके द्वारा भगवान्की स्तुति और भगवान्का प्रादुर्भाव",1134],["५-श्रीनारदजीके उपदेशसे दक्षपुत्रोंकी विरक्ति तथा नारदजीको दक्षका शाप",1145],["६-दक्षप्रजापतिकी साठ कन्याओंके वंशका विवरण",1153],["७-बृहस्पतिजीके द्वारा देवताओंका त्याग और विश्वरूपका देवगुरुके रूपमें वरण",1160],["८-नारायणकवचका उपदेश",1168],["९-विश्वरूपका वध, वृत्रासुरद्वारा देवताओंकी हार और भगवान्की प्रेरणासे देवताओंका दधीचि ऋषिके पास जाना",1177],["१०-देवताओंद्वारा दधीचि ऋषिकी अस्थियोंसे वज्रनिर्माण और वृत्रासुरकी सेनापर आक्रमण",1189],["११-वृत्रासुरकी वीरवाणी और भगवत्प्राप्ति",1195],["१२-वृत्रासुरका वध",1202],["१३-इन्द्रपर ब्रह्महत्याका आक्रमण",1209],["१४-वृत्रासुरका पूर्वचरित्र",1214],["१५-चित्रकेतुको अंगिरा और नारदजीका उपदेश",1225],["१६-चित्रकेतुका वैराग्य तथा संकर्षणदेवके दर्शन",1231],["१७-चित्रकेतुको पार्वतीजीका शाप",1244],["१८-अदिति और दितिकी सन्तानोंकी तथा मरुद्गणोंकी उत्पत्तिका वर्णन",1252],["१९-पुंसवन-व्रतकी विधि",1266]]],["सप्तम स्कन्ध",[["१-नारद-युधिष्ठिर-संवाद और जय-विजयकी कथा",1272],["२-हिरण्याक्षका वध होनेपर हिरण्यकशिपुका अपनी माता और कुटुम्बियोंको समझाना",1281],["३-हिरण्यकशिपुकी तपस्या और वरप्राप्ति",1293],["४-हिरण्यकशिपुके अत्याचार और प्रह्लादके गुणोंका वर्णन",1300],["५-हिरण्यकशिपुके द्वारा प्रह्लादजीके वधका प्रयत्न",1309],["६-प्रह्लादजीका असुर-बालकोंको उपदेश",1320],["७-प्रह्लादजीद्वारा माताके गर्भमें प्राप्त हुए नारदजीके उपदेशका वर्णन",1328],["८-नृसिंहभगवान्का प्रादुर्भाव, हिरण्यकशिपुका वध एवं ब्रह्मादि देवताओंद्वारा भगवान्की स्तुति",1338],["९-प्रह्लादजीके द्वारा नृसिंहभगवान्की स्तुति",1353],["१०-प्रह्लादजीके राज्याभिषेक और त्रिपुरदहनकी कथा",1368],["११-मानवधर्म, वर्णधर्म और स्त्रीधर्मका निरूपण",1381],["१२-ब्रह्मचर्य और वानप्रस्थआश्रमोंके नियम",1387],["१३-यतिधर्मका निरूपण और अवधूत-प्रह्लाद-संवाद",1394],["१४-गृहस्थसम्बन्धी सदाचार",1403],["१५-गृहस्थोंके लिये मोक्षधर्मका वर्णन",1410]]],["अष्टम स्कन्ध",[["१-मन्वन्तरोंका वर्णन",1425],["२-ग्राहके द्वारा गजेन्द्रका पकड़ा जाना",1432],["३-गजेन्द्रके द्वारा भगवान्की स्तुति और उसका संकटसे मुक्त होना",1439],["४-गज और ग्राहका पूर्वचरित्र तथा उनका उद्धार",1448],["५-देवताओंका ब्रह्माजीके पास जाना और ब्रह्माकृत भगवान्की स्तुति",1453],["६-देवताओं और दैत्योंका मिलकर समुद्रमन्थनके लिये उद्योग करना",1464],["७-समुद्रमन्थनका आरम्भ और भगवान् शंकरका विषपान",1473],["८-समुद्रसे अमृतका प्रकट होना और भगवान्का मोहिनी-अवतार ग्रहण करना",1484],["९-मोहिनी-रूपसे भगवान्के द्वारा अमृत बाँटा जाना",1493],["१०-देवासुर-संग्राम",1499],["११-देवासुर-संग्रामकी समाप्ति",1509],["१२-मोहिनीरूपको देखकर महादेवजीका मोहित होना",1518],["१३-आगामी सात मन्वन्तरोंका वर्णन",1528],["१४-मनु आदिके पृथक्-पृथक् कर्मोंका निरूपण",1533],["१५-राजा बलिकी स्वर्गपर विजय",1536],["१६-कश्यपजीके द्वारा अदितिको पयोव्रतका उपदेश",1543],["१७-भगवान्का प्रकट होकर अदितिको वर देना",1554],["१८-वामनभगवान्का प्रकट होकर राजा बलिकी यज्ञशालामें पधारना",1560],["१९-भगवान् वामनका बलिसे तीन पग पृथ्वी माँगना, बलिका वचन देना और शुक्राचार्यजीका उन्हें रोकना",1567],["२०-भगवान् वामनजीका विराट्रूप होकर दो ही पगसे पृथ्वी और स्वर्गको नाप लेना",1575],["२१-बलिका बाँधा जाना",1582],["२२-बलिके द्वारा भगवान्की स्तुति और भगवान्का उसपर प्रसन्न होना",1588],["२३-बलिका बन्धनसे छूटकर सुतललोकको जाना",1596],["२४-भगवान्के मत्स्यावतारकी कथा",1602]]]],[["नवम स्कन्ध",[["१-वैवस्वत मनुके पुत्र राजा सुद्युम्नकी कथा",10],["२-पृषध्र आदि मनुके पाँच पुत्रोंका वंश",17],["३-महर्षि च्यवन और सुकन्याका चरित्र, राजा शर्यातिका वंश",23],["४-नाभाग और अम्बरीषकी कथा",29],["५-दुर्वासाजीकी दुःखनिवृत्ति",42],["६-इक्ष्वाकुके वंशका वर्णन, मान्धाता और सौभरि ऋषिकी कथा",48],["७-राजा त्रिशंकु और हरिश्चन्द्रकी कथा",73],["८-सगर-चरित्र",78],["९-भगीरथ-चरित्र और गंगावतरण",84],["१०-भगवान् श्रीरामकी लीलाओंका वर्णन",93],["११-भगवान् श्रीरामकी शेष लीलाओंका वर्णन",105],["१२-इक्ष्वाकुवंशके शेष राजाओंका वर्णन",112],["१३-राजा निमिके वंशका वर्णन",115],["१४-चन्द्रवंशका वर्णन",120],["१५-ऋचीक, जमदग्नि और परशुरामजीका चरित्र",129],["१६-परशुरामजीके द्वारा क्षत्रिय-संहार और विश्वामित्रजीके वंशकी कथा",137],["१७-क्षत्रवृद्ध, रजि आदि राजाओंके वंशका वर्णन",144],["१८-ययाति-चरित्र",147],["१९-ययातिका गृहत्याग",156],["२०-पूरुके वंश, राजा दुष्यन्त और भरतके चरित्रका वर्णन",161],["२१-भरतवंशका वर्णन, राजा रन्तिदेवकी कथा",168],["२२-पांचाल, कौरव और मगधदेशीय राजाओंके वंशका वर्णन",174],["२३-अनु, द्रुह्यु, तुर्वसु और यदुके वंशका वर्णन",182],["२४-विदर्भके वंशका वर्णन",188]]],["दशम स्कन्ध (पूर्वार्ध)",[["१-भगवान्के द्वारा पृथ्वीको आश्वासन, वसुदेव-देवकीका विवाह और कंसके द्वारा देवकीके छः पुत्रोंकी हत्या",198],["२-भगवान्का गर्भ-प्रवेश और देवताओंद्वारा गर्भस्तुति",211],["३-भगवान् श्रीकृष्णका प्राकट्य",221],["४-कंसके हाथसे छूटकर योगमायाका आकाशमें जाकर भविष्यवाणी करना",236],["५-गोकुलमें भगवान्का जन्ममहोत्सव",244],["६-पूतना-उद्धार",250],["७-शकट-भंजन और तृणावर्त-उद्धार",261],["८-नामकरण-संस्कार और बाललीला",270],["९-श्रीकृष्णका ऊखलसे बाँधा जाना",291],["१०-यमलार्जुनका उद्धार",303],["११-गोकुलसे वृन्दावन जाना तथा वत्सासुर और बकासुरका उद्धार",313],["१२-अघासुरका उद्धार",324],["१३-ब्रह्माजीका मोह और उसका नाश",334],["१४-ब्रह्माजीके द्वारा भगवान्की स्तुति",348],["१५-धेनुकासुरका उद्धार और ग्वालबालोंको कालियनागके विषसे बचाना",363],["१६-कालियपर कृपा",373],["१७-कालियके कालियदहमें आनेकी कथा तथा भगवान्का व्रजवासियोंको दावानलसे बचाना",388],["१८-प्रलम्बासुर-उद्धार",394],["१९-गौओं और गोपोंको दावानलसे बचाना",401],["२०-वर्षा और शरद्ऋतुका वर्णन",405],["२१-वेणुगीत",414],["२२-चीरहरण",421],["२३-यज्ञपत्नियोंपर कृपा",435],["२४-इन्द्रयज्ञ-निवारण",446],["२५-गोवर्धनधारण",453],["२६-नन्दबाबासे गोपोंकी श्रीकृष्णके प्रभावके विषयमें बातचीत",460],["२७-श्रीकृष्णका अभिषेक",465],["२८-वरुणलोकसे नन्दजीको छुड़ाकर लाना",471],["२९-रासलीलाका आरम्भ",475],["३०-श्रीकृष्णके विरहमें गोपियोंकी दशा",487],["३१-गोपिकागीत",496],["३२-भगवान्का प्रकट होकर गोपियोंको सान्त्वना देना",502],["३३-महारास",507],["३४-सुदर्शन और शंखचूडका उद्धार",527],["३५-युगलगीत",533],["३६-अरिष्टासुरका उद्धार और कंसका श्रीअक्रूरजीको व्रजमें भेजना",541],["३७-केशी और व्योमासुरका उद्धार तथा नारदजीके द्वारा भगवान्की स्तुति",548],["३८-अक्रूरजीकी व्रजयात्रा",556],["३९-श्रीकृष्ण-बलरामका मथुरागमन",565],["४०-अक्रूरजीके द्वारा भगवान् श्रीकृष्णकी स्तुति",576],["४१-श्रीकृष्णका मथुराजीमें प्रवेश",582],["४२-कुब्जापर कृपा, धनुषभंग और कंसकी घबड़ाहट",592],["४३-कुवलयापीड़का उद्धार और अखाड़ेमें प्रवेश",599],["४४-चाणूर, मुष्टिक आदि पहलवानोंका तथा कंसका उद्धार",606],["४५-श्रीकृष्ण-बलरामका यज्ञोपवीत और गुरुकुल प्रवेश",615],["४६-उद्धवजीकी व्रजयात्रा",624],["४७-उद्धव तथा गोपियोंकी बातचीत और भ्रमरगीत",634],["४८-भगवान्का कुब्जा और अक्रूरजीके घर जाना",650],["४९-अक्रूरजीका हस्तिनापुर जाना",658]]],["दशम स्कन्ध (उत्तरार्ध)",[["५०-जरासन्धसे युद्ध और द्वारकापुरीका निर्माण",664],["५१-कालयवनका भस्म होना, मुचुकुन्दकी कथा",675],["५२-द्वारकागमन, श्रीबलरामजीका विवाह तथा श्रीकृष्णके पास रुक्मिणीजीका सन्देशा लेकर ब्राह्मणका आना",687],["५३-रुक्मिणीहरण",695],["५४-शिशुपालके साथी राजाओंकी और रुक्मीकी हार तथा श्रीकृष्ण-रुक्मिणी-विवाह",705],["५५-प्रद्युम्नका जन्म और शम्बरासुरका वध",715],["५६-स्यमन्तकमणिकी कथा, जाम्बवती और सत्यभामाके साथ श्रीकृष्णका विवाह",722],["५७-स्यमन्तक-हरण, शतधन्वाका उद्धार और अक्रूरजीको फिरसे द्वारका बुलाना",730],["५८-भगवान् श्रीकृष्णके अन्यान्य विवाहोंकी कथा",738],["५९-भौमासुरका उद्धार और सोलह हजार एक सौ राजकन्याओंके साथ भगवान्का विवाह",748],["६०-श्रीकृष्ण-रुक्मिणी-संवाद",758],["६१-भगवान्की सन्ततिका वर्णन तथा अनिरुद्धके विवाहमें रुक्मीका मारा जाना",771],["६२-ऊषा-अनिरुद्ध-मिलन",779],["६३-भगवान् श्रीकृष्णके साथ बाणासुरका युद्ध",786],["६४-नृग राजाकी कथा",796],["६५-श्रीबलरामजीका व्रजगमन",804],["६६-पौण्ड्रक और काशिराजका उद्धार",810],["६७-द्विविदका उद्धार",818],["६८-कौरवोंपर बलरामजीका कोप और साम्बका विवाह",823],["६९-देवर्षि नारदजीका भगवान्की गृहचर्या देखना",832],["७०-भगवान् श्रीकृष्णकी नित्यचर्या और उनके पास जरासन्धके कैदी राजाओंके दूतका आना",841],["७१-श्रीकृष्णभगवान्का इन्द्रप्रस्थ पधारना",851],["७२-पाण्डवोंके राजसूययज्ञका आयोजन और जरासन्धका उद्धार",860],["७३-जरासन्धके जेलसे छूटे हुए राजाओंकी विदाई और भगवान्का इन्द्रप्रस्थ लौट आना",869],["७४-भगवान्की अग्रपूजा और शिशुपालका उद्धार",876],["७५-राजसूययज्ञकी पूर्ति और दुर्योधनका अपमान",885],["७६-शाल्वके साथ यादवोंका युद्ध",893],["७७-शाल्व-उद्धार",899],["७८-दन्तवक्त्र और विदूरथका उद्धार तथा तीर्थयात्रामें बलरामजीके हाथसे सूतजीका वध",906],["७९-बल्वलका उद्धार और बलरामजीकी तीर्थयात्रा",913],["८०-श्रीकृष्णके द्वारा सुदामाजीका स्वागत",919],["८१-सुदामाजीको ऐश्वर्यकी प्राप्ति",927],["८२-भगवान् श्रीकृष्ण-बलरामसे गोप-गोपियोंकी भेंट",935],["८३-भगवान्की पटरानियोंके साथ द्रौपदीकी बातचीत",945],["८४-वसुदेवजीका यज्ञोत्सव",954],["८५-श्रीभगवान्के द्वारा वसुदेवजीको ब्रह्मज्ञानका उपदेश तथा देवकीजीके छः पुत्रोंको लौटा लाना",967],["८६-सुभद्राहरण और भगवान्का मिथिलापुरीमें राजा जनक और श्रुतदेव ब्राह्मणके घर एक ही साथ जाना",978],["८७-वेदस्तुति",989],["८८-शिवजीका संकटमोचन",1012],["८९-भृगुजीके द्वारा त्रिदेवोंकी परीक्षा तथा भगवान्का मरे हुए ब्राह्मण-बालकोंको वापस लाना",1020],["९०-भगवान् श्रीकृष्णके लीला-विहारका वर्णन",1032]]],["एकादश स्कन्ध",[["१-यदुवंशको ऋषियोंका शाप",1043],["२-वसुदेवजीके पास श्रीनारदजीका आना और उन्हें राजा जनक तथा नौ योगीश्वरोंका संवाद सुनाना",1049],["३-माया, मायासे पार होनेके उपाय तथा ब्रह्म और कर्मयोगका निरूपण",1061],["४-भगवान्के अवतारोंका वर्णन",1073],["५-भक्तिहीन पुरुषोंकी गति और भगवान्की पूजाविधिका वर्णन",1079],["६-देवताओंकी भगवान्से स्वधाम सिधारनेके लिये प्रार्थना तथा यादवोंको प्रभासक्षेत्र जानेकी तैयारी करते देखकर उद्धवका भगवान्के पास आना",1090],["७-अवधूतोपाख्यान—पृथ्वीसे लेकर कबूतरतक आठ गुरुओंकी कथा",1101],["८-अवधूतोपाख्यान—अजगरसे लेकर पिंगलातक नौ गुरुओंकी कथा",1115],["९-अवधूतोपाख्यान—कुररसे लेकर भृंगीतक सात गुरुओंकी कथा",1124],["१०-लौकिक तथा पारलौकिक भोगोंकी असारताका निरूपण",1131],["११-बद्ध, मुक्त और भक्तजनोंके लक्षण",1139],["१२-सत्संगकी महिमा और कर्म तथा कर्मत्यागकी विधि",1148],["१३-हंसरूपसे सनकादिको दिये हुए उपदेशका वर्णन",1154],["१४-भक्तियोगकी महिमा तथा ध्यानविधिका वर्णन",1162],["१५-भिन्न-भिन्न सिद्धियोंके नाम और लक्षण",1171],["१६-भगवान्की विभूतियोंका वर्णन",1178],["१७-वर्णाश्रम-धर्म-निरूपण",1185],["१८-वानप्रस्थ और संन्यासीके धर्म",1195],["१९-भक्ति, ज्ञान और यम-नियमादि साधनोंका वर्णन",1204],["२०-ज्ञानयोग, कर्मयोग और भक्तियोग",1212],["२१-गुण-दोष व्यवस्थाका स्वरूप और रहस्य",1219],["२२-तत्त्वोंकी संख्या और पुरुष-प्रकृति-विवेक",1228],["२३-एक तितिक्षु ब्राह्मणका इतिहास",1240],["२४-सांख्ययोग",1252],["२५-तीनों गुणोंकी वृत्तियोंका निरूपण",1257],["२६-पुरूरवाकी वैराग्योक्ति",1263],["२७-क्रियायोगका वर्णन",1270],["२८-परमार्थनिरूपण",1280],["२९-भागवतधर्मोंका निरूपण और उद्धवजीका बदरिकाश्रमगमन",1291],["३०-यदुकुलका संहार",1301],["३१-श्रीभगवान्का स्वधामगमन",1310]]],["द्वादश स्कन्ध",[["१-कलियुगके राजवंशोंका वर्णन",1316],["२-कलियुगके धर्म",1323],["३-राज्य, युगधर्म और कलियुगके दोषोंसे बचनेका उपाय—नामसंकीर्तन",1331],["४-चार प्रकारके प्रलय",1341],["५-श्रीशुकदेवजीका अन्तिम उपदेश",1349],["६-परीक्षित्की परमगति, जनमेजयका सर्पसत्र और वेदोंके शाखाभेद",1352],["७-अथर्ववेदकी शाखाएँ और पुराणोंके लक्षण",1367],["८-मार्कण्डेयजीकी तपस्या और वर-प्राप्ति",1372],["९-मार्कण्डेयजीका माया-दर्शन",1382],["१०-मार्कण्डेयजीको भगवान् शंकरका वरदान",1389],["११-भगवान्के अंग, उपांग और आयुधोंका रहस्य तथा विभिन्न सूर्यगणोंका वर्णन",1397],["१२-श्रीमद्भागवतकी संक्षिप्त विषय-सूची",1406],["१३-विभिन्न पुराणोंकी श्लोक-संख्या और श्रीमद्भागवतकी महिमा",1419]]],["श्रीमद्भागवतमाहात्म्य",[["१-परीक्षित् और वज्रनाभका समागम, शाण्डिल्य-मुनिके मुखसे भगवान्की लीलाके रहस्य और व्रजभूमिके महत्त्वका वर्णन",1425],["२-यमुना और श्रीकृष्णपत्नियोंका संवाद, कीर्तनोत्सवमें उद्धवजीका प्रकट होना",1433],["३-श्रीमद्भागवतकी परम्परा और उसका माहात्म्य, भागवतश्रवणसे श्रोताओंको भगवद्धामकी प्राप्ति",1440],["४-श्रीमद्भागवतका स्वरूप, प्रमाण, श्रोता-वक्ताके लक्षण, श्रवणविधि और माहात्म्य",1453],["१-श्रीमद्भागवत-पाठके विभिन्न प्रयोग",1462],["२-श्रीगोविन्ददामोदरस्तोत्रम्",1517],["३-श्रीमद्भागवतकी आरती",1519]]]]];
  var HINDI = ['१', '२'].map(function (n, i) {
    var v = { id: 2001 + i, name: 'श्रीमद्भागवत महापुराण · खण्ड ' + n, groups: HINDI_INDEX[i],
      url: 'https://raw.githubusercontent.com/radhanamejapcounter-svg/mass-downloader/main/Srimad%20Bhagavat%20Mahapuran%20Volume%20' + (i + 1) + '%20Sanskrit%20Hindi.pdf' };
    v.where = function (page) {                         // chapter that a page belongs to
      var found = '';
      v.groups.forEach(function (g) { g[1].forEach(function (c) { if (c[1] <= page) found = g[0] + ' · ' + c[0]; }); });
      return found;
    };
    return v;
  });
  var PDFJS = 'https://cdnjs.cloudflare.com/ajax/libs/pdf.js/3.11.174/';
  var CACHE = 'bhagavatam-v1';
  var chapters = null, saved = new Set(), stack = [], root = null, job = null, pdfReady = null, cleanup = null;

  var T = {
    bn: { file: 'ডাউনলোড', whole: '⬇ সম্পূর্ণ বই ডাউনলোড', askBook: 'সম্পূর্ণ বইটি ডাউনলোড হবে। Wi-Fi ব্যবহার করা ভালো। শুরু করব?', marks: 'বুকমার্ক', page: 'পৃষ্ঠা', none: 'কোনো বুকমার্ক নেই', title: 'শ্রীমদ্ভাগবতম্', sub: 'স্কন্ধ ও অধ্যায় · অনলাইন ও অফলাইন পাঠ', open: 'খুলুন', sk: 'স্কন্ধ', all: '⬇ সম্পূর্ণ ভাগবত ডাউনলোড (প্রায় ১.৩ GB)', one: '⬇ এই স্কন্ধ ডাউনলোড', del: '🗑 ডাউনলোড মুছুন', stop: 'থামান', off: 'অফলাইনে আছে', load: 'লোড হচ্ছে…', err: 'লোড করা গেল না। ইন্টারনেট দেখে আবার চেষ্টা করুন।', fail: 'টি ডাউনলোড হয়নি — আবার চাপুন', ask: 'প্রায় ১.৩ GB ডাউনলোড হবে। Wi-Fi ব্যবহার করা ভালো। শুরু করব?', askDel: 'ডাউনলোড করা ফাইল মুছবেন?', retry: 'আবার চেষ্টা' },
    hi: { file: 'डाउनलोड', whole: '⬇ पूरी पुस्तक डाउनलोड', askBook: 'पूरी पुस्तक डाउनलोड होगी। Wi-Fi बेहतर है। शुरू करें?', marks: 'बुकमार्क', page: 'पृष्ठ', none: 'कोई बुकमार्क नहीं', title: 'श्रीमद्भागवतम् (বাংলা)', sub: 'स्कन्ध एवं अध्याय · ऑनलाइन और ऑफ़लाइन पाठ', open: 'खोलें', sk: 'स्कन्ध', all: '⬇ सम्पूर्ण भागवत डाउनलोड (लगभग 1.3 GB)', one: '⬇ यह स्कन्ध डाउनलोड', del: '🗑 डाउनलोड हटाएँ', stop: 'रोकें', off: 'ऑफ़लाइन उपलब्ध', load: 'लोड हो रहा है…', err: 'लोड नहीं हुआ। इंटरनेट जाँचकर फिर कोशिश करें।', fail: ' डाउनलोड नहीं हुए — फिर दबाएँ', ask: 'लगभग 1.3 GB डाउनलोड होगा। Wi-Fi बेहतर है। शुरू करें?', askDel: 'डाउनलोड की गई फ़ाइलें हटाएँ?', retry: 'फिर कोशिश' }
  };
  // ── Notes: a local copy on the device, synced to users/{uid}/bhagavatamNotes ──
  var INK = 'https://bh.local/ink/', tool = '', color = '#d32f2f', penSeen = false;
  function uid() { try { return (fbUser && fbUser.uid) || ''; } catch (e) { return ''; } }
  function col(u) { try { return u && uid() === u && fbDb ? fbDb.collection('users').doc(u).collection('bhagavatamNotes') : null; } catch (e) { return null; } }
  async function localPut(who, id, rec) { await (await caches.open(CACHE)).put(INK + who + '/' + id, new Response(JSON.stringify(rec))); }
  async function localGet(who, id) { var r = await (await caches.open(CACHE)).match(INK + who + '/' + id); return r ? r.json() : null; }
  function notes(ch, changed) {
    var who = uid() || 'guest', pages = {}, queue = Promise.resolve();
    function push(n) {
      var rec = pages[n], c = col(who), id = ch.id + '_' + n;
      if (!c || !rec) return;
      var u = rec.u;
      c.doc(id).set({ ch: ch.id, s: rec.s, u: u }).then(function () {
        if (pages[n].u === u) { pages[n].d = false; return localPut(who, id, pages[n]); }
      }).catch(function () { say('Notes not synced — they are saved on this device'); });
    }
    return {
      get: function (n) { return pages[n] ? pages[n].s : []; },
      set: function (n, strokes) {
        var rec = pages[n] = { s: strokes, u: Date.now(), d: true };
        if (JSON.stringify(rec).length > 900000) say('This page is full of notes. Erase some.');
        queue = queue.then(function () { return localPut(who, ch.id + '_' + n, rec); }).then(function () { push(n); }).catch(function () { say('Could not save notes'); });
      },
      load: async function (count) {
        var store = await caches.open(CACHE), wanted = {};
        (await store.keys()).forEach(function (r) {       // only the pages that have notes
          var m = r.url.match(/\/ink\/([^/]+)\/(\d+)_(\d+)$/);
          if (m && +m[2] === ch.id && (m[1] === who || m[1] === 'guest') && +m[3] <= count) wanted[m[3]] = true;
        });
        for (var n of Object.keys(wanted)) {
          var rec = await localGet(who, ch.id + '_' + n);
          if (!rec && who !== 'guest') {          // notes made before signing in move to this account
            rec = await localGet('guest', ch.id + '_' + n);
            if (rec) { rec.d = true; await localPut(who, ch.id + '_' + n, rec); await store.delete(INK + 'guest/' + ch.id + '_' + n); }
          }
          if (rec && !pages[n]) pages[n] = rec;
        }
        changed();
        var c = col(who);
        if (!c) return;
        c.where('ch', '==', ch.id).get().then(function (snap) {
          snap.forEach(function (d) {
            var n = Number(d.id.split('_')[1]), v = d.data();
            if (!pages[n] || v.u > pages[n].u) { pages[n] = { s: v.s || [], u: v.u, d: false }; localPut(who, d.id, pages[n]); }
          });
          Object.keys(pages).forEach(function (n) { if (pages[n].d) push(Number(n)); });
          changed();
        }).catch(function () {});
      }
    };
  }

  // Bookmarks: one record per page. Removing keeps a "del" record so it syncs too.
  var marks = {}, marksOf = null;
  function marksCol(who) { try { return who && uid() === who && fbDb ? fbDb.collection('users').doc(who).collection('bhagavatamBookmarks') : null; } catch (e) { return null; } }
  function keepMarks() { return localPut(marksOf, 'bookmarks', marks).catch(function () { say('Could not save bookmark'); }); }
  function pushMark(k) { var c = marksCol(marksOf); if (c) c.doc(k).set(marks[k]).catch(function () {}); }
  async function loadMarks(changed) {
    var who = uid() || 'guest';
    if (who !== marksOf) {
      var mine = (await localGet(who, 'bookmarks')) || {};
      if (who !== 'guest') {
        var guest = await localGet('guest', 'bookmarks');
        if (guest) { mine = Object.assign(guest, mine); await (await caches.open(CACHE)).delete(INK + 'guest/bookmarks'); }
      }
      marks = mine; marksOf = who; await keepMarks();
    }
    var c = marksCol(who);
    if (c) c.get().then(function (snap) {
      var cloud = {};
      snap.forEach(function (d) { cloud[d.id] = d.data(); if (!marks[d.id] || cloud[d.id].u > marks[d.id].u) marks[d.id] = cloud[d.id]; });
      Object.keys(marks).forEach(function (k) { if (!cloud[k] || marks[k].u > cloud[k].u) pushMark(k); });
      keepMarks(); changed();
    }).catch(function () {});
  }
  function marked(ch, page) { var m = marks[ch.id + '_' + page]; return !!m && !m.del; }
  function setMark(ch, page, on) {
    var k = ch.id + '_' + page;
    marks[k] = { ch: ch.id, page: page, u: Date.now(), del: !on };
    keepMarks().then(function () { pushMark(k); });
  }
  function markList() {
    return Object.values(marks).filter(function (m) { return !m.del && chapters.some(function (c) { return c.id === m.ch; }); }).sort(function (a, b) { return a.ch - b.ch || a.page - b.page; });
  }
  function openChapter(ch) { go({ title: ch.name, chapter: ch, draw: function (b) { reader(b, ch); } }); }
  function bookmarks(body) {
    var list = markList();
    if (!list.length) body.appendChild(el('div', 'bh-info', t().none));
    list.forEach(function (m) {
      var ch = chapters.find(function (c) { return c.id === m.ch; });
      if (!ch) return;
      var row = el('div', 'bh-line');
      row.appendChild(btn('bh-row', ch.name + (ch.where ? ' · ' + ch.where(m.page) : '') + '  ·  ' + t().page + ' ' + m.page, function () {
        try { localStorage.setItem('bh-page:' + ch.url, m.page - 1); } catch (e) {}
        openChapter(ch);
      }));
      var x = btn('bh-dl', '✕', function () { setMark(ch, m.page, false); refresh(); });
      x.setAttribute('aria-label', 'Remove bookmark');
      row.appendChild(x); body.appendChild(row);
    });
  }

  // Points are stored as fractions of the page width, so notes stay put at any zoom.
  function paint(cv, strokes) {
    var g = cv.getContext('2d'), w = cv.width;
    g.clearRect(0, 0, cv.width, cv.height);
    strokes.forEach(function (s) {
      g.globalAlpha = s.t === 'h' ? 0.35 : 1;
      g.strokeStyle = s.c; g.lineCap = s.t === 'h' ? 'butt' : 'round'; g.lineJoin = 'round';
      g.lineWidth = w * (s.t === 'h' ? 0.028 : 0.004);
      g.beginPath(); g.moveTo(s.p[0] * w, s.p[1] * w);
      for (var i = 2; i < s.p.length; i += 2) g.lineTo(s.p[i] * w, s.p[i + 1] * w);
      if (s.p.length === 2) g.lineTo(s.p[0] * w + 0.1, s.p[1] * w);
      g.stroke();
    });
    g.globalAlpha = 1;
  }
  function near(s, x, y) {
    var p = s.p, r = s.t === 'h' ? 0.022 : 0.015;
    for (var i = 0; i < p.length; i += 2) {
      var ax = p[i], ay = p[i + 1], bx = i + 2 < p.length ? p[i + 2] : ax, by = i + 3 < p.length ? p[i + 3] : ay;
      var dx = bx - ax, dy = by - ay, k = Math.max(0, Math.min(1, ((x - ax) * dx + (y - ay) * dy) / (dx * dx + dy * dy || 1)));
      if (Math.hypot(x - ax - k * dx, y - ay - k * dy) < r) return true;
    }
    return false;
  }

  // Drawing and two-finger zoom on the reader.
  function gestures(body, store, history_) {
    var cur = null, tap = null, pinch = null, zoom = 1, lastPen = false;
    function at(e, box) {
      var r = box.getBoundingClientRect(), x = (e.clientX - r.left) / r.width, y = (e.clientY - r.top) / r.width;
      if (body.classList.contains('bh-turned')) { x = 1 - x; y = r.height / r.width - y; }
      return [+x.toFixed(4), +y.toFixed(4)];
    }
    function repaint(box, extra) { var cv = box.querySelector('.bh-ink'); if (cv) paint(cv, store.get(+box.dataset.n).concat(extra ? [extra] : [])); }
    function change(n, next) { history_.redo.length = 0; history_.push([n, store.get(n)]); store.set(n, next); }
    function erase(e) {
      var n = +cur.box.dataset.n, p = at(e, cur.box), old = store.get(n);
      var next = old.filter(function (s) { return !near(s, p[0], p[1]); });
      if (next.length !== old.length) { change(n, next); repaint(cur.box); }
    }
    body.addEventListener('pointerdown', function (e) {
      lastPen = e.pointerType === 'pen';
      if (lastPen) penSeen = true;
      var box = e.target.closest('.bh-page');
      if (!tool || !box || cur || pinch || (e.pointerType === 'touch' && penSeen) || (e.pointerType === 'mouse' && e.button)) return;
      cur = { box: box, id: e.pointerId, s: tool === 'e' ? null : { t: tool, c: color, p: at(e, box) },
        x: e.clientX, y: e.clientY, time: e.timeStamp, far: 0, before: store.get(+box.dataset.n), depth: history_.length };
      if (tool === 'e') erase(e); else repaint(box, cur.s);
    });
    body.addEventListener('pointermove', function (e) {
      if (!cur || e.pointerId !== cur.id) return;
      cur.far = Math.max(cur.far, Math.hypot(e.clientX - cur.x, e.clientY - cur.y));
      if (!cur.s) return erase(e);
      if (cur.s.t === 'p') {
        var list = (e.getCoalescedEvents && e.getCoalescedEvents()) || [];
        (list.length ? list : [e]).forEach(function (ev) { cur.s.p.push.apply(cur.s.p, at(ev, cur.box)); });
      } else {                                       // underline and highlight stay straight
        cur.s.p = [cur.s.p[0], cur.s.p[1], at(e, cur.box)[0], cur.s.p[1]];
      }
      repaint(cur.box, cur.s);
    });
    function end(e) {
      if (!cur || e.pointerId !== cur.id) return;
      var done = cur; cur = null;
      // Two quick pencil taps in one spot switch between eraser and the last drawing tool.
      if (e.type === 'pointerup' && e.pointerType === 'pen' && done.far < 14 && e.timeStamp - done.time < 320) {
        if (tap && tap.box === done.box && done.time - tap.time < 550 && Math.hypot(done.x - tap.x, done.y - tap.y) < 36) {
          store.set(+tap.box.dataset.n, tap.before); history_.length = tap.depth;   // take back the first tap
          body.pick(tool === 'e' ? drawTool : 'e');
          tap = null; repaint(done.box);
          return;
        }
        tap = done;
      } else tap = null;
      if (done.s && e.type === 'pointerup') change(+done.box.dataset.n, store.get(+done.box.dataset.n).concat([done.s]));
      repaint(done.box);
    }
    body.addEventListener('pointerup', end);
    body.addEventListener('pointercancel', end);

    function span(t) { return Math.hypot(t[0].clientX - t[1].clientX, t[0].clientY - t[1].clientY); }
    function setZoom(z, mx, my) {
      z = Math.max(1, Math.min(4, z));
      var r = body.getBoundingClientRect(), x = mx - r.left, y = my - r.top, k = z / zoom;
      var left = (body.scrollLeft + x) * k - x, top = (body.scrollTop + y) * k - y;
      zoom = z; body.style.setProperty('--bh-zoom', z * 100 + '%');
      body.scrollLeft = left; body.scrollTop = top;
    }
    body.addEventListener('touchstart', function (e) {
      if (e.touches.length === 2) {
        e.preventDefault();
        if (cur) { var b = cur.box; cur = null; repaint(b); }
        pinch = { d: span(e.touches), z: zoom };
        return;
      }
      stopScroll(e);
    }, { passive: false });
    function stopScroll(e) {
      var stylus = e.changedTouches[0].touchType === 'stylus' || lastPen;
      if (tool && e.target.closest('.bh-page') && (stylus || !penSeen)) e.preventDefault();
    }
    body.addEventListener('touchmove', function (e) {
      if (pinch && e.touches.length === 2) {
        e.preventDefault();
        setZoom(pinch.z * span(e.touches) / pinch.d, (e.touches[0].clientX + e.touches[1].clientX) / 2, (e.touches[0].clientY + e.touches[1].clientY) / 2);
      } else if (!pinch) stopScroll(e);
    }, { passive: false });
    function lift(e) {
      if (!pinch || e.touches.length) return;
      var changed = pinch.z !== zoom; pinch = null;
      if (changed && body.redraw) body.redraw();       // sharpen at the new size
    }
    body.addEventListener('touchend', lift);
    body.addEventListener('touchcancel', lift);
    body.addEventListener('gesturestart', function (e) { e.preventDefault(); });
    return { repaintAll: function () { body.querySelectorAll('.bh-page').forEach(function (b) { if (!cur || cur.box !== b) repaint(b); }); }, repaint: repaint };
  }

  var drawTool = 'p';
  // Tool pictures: a barrel with its own tip; the chosen one stands up.
  function art(tip) {
    return '<svg viewBox="0 0 30 70" width="30" height="70" aria-hidden="true">' + tip + '</svg>';
  }
  var BARREL = '<path d="M7 34H23V70H7Z" fill="#2b2b2e" stroke="#6a6a70"/>';
  var ICONS = {
    '': art(BARREL + '<path d="M10 34V17a2.5 2.5 0 015 0V8a2.5 2.5 0 015 0v11l4-2c3 0 3 3 1 6l-5 11Z" fill="#f1d3b5" stroke="#8a6a50"/>'),
    p: art(BARREL + '<path d="M7 34L13 10H17L23 34Z" fill="#3a3a3e" stroke="#6a6a70"/><path d="M13 10L15 3L17 10Z" fill="currentColor"/><rect x="7" y="42" width="16" height="4" fill="currentColor"/>'),
    u: art(BARREL + '<path d="M9 34V22H21V34Z" fill="#3a3a3e" stroke="#6a6a70"/><rect x="12" y="14" width="6" height="8" fill="#55555a"/><rect x="14" y="4" width="2" height="10" fill="currentColor"/><rect x="7" y="46" width="16" height="9" fill="currentColor"/>'),
    h: art(BARREL + '<path d="M7 34L10 20H20L23 34Z" fill="#3a3a3e" stroke="#6a6a70"/><path d="M10 20V12L20 5V20Z" fill="currentColor"/><rect x="7" y="44" width="16" height="11" fill="currentColor"/>'),
    e: art(BARREL + '<path d="M7 34V14Q7 6 15 6T23 14V34Z" fill="#e8a19d" stroke="#b66"/><rect x="7" y="30" width="16" height="6" fill="#55555a"/>')
  };
  var drawTool = 'p';
  function arrow(d) { return '<svg viewBox="0 0 24 24" width="22" height="22" fill="none" stroke="currentColor" stroke-width="2.2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="' + d + '"/></svg>'; }
  function toolbar(store, undoList, g, body) {
    var bar = el('div', 'bh-tools');
    function pick(list, b) { list.forEach(function (x) { x.classList.remove('on'); x.setAttribute('aria-pressed', 'false'); }); b.classList.add('on'); b.setAttribute('aria-pressed', 'true'); }
    function step(from, to) {                          // undo and redo
      var last = from.pop(); if (!last) return;
      to.push([last[0], store.get(last[0])]); store.set(last[0], last[1]); g.repaintAll();
    }
    [['M9 14L4 9l5-5M4 9h10a6 6 0 010 12h-3', 'Undo', function () { step(undoList, undoList.redo); }], ['M15 14l5-5-5-5M20 9H10a6 6 0 000 12h3', 'Redo', function () { step(undoList.redo, undoList); }]].forEach(function (d) {
      var b = btn('bh-round', '', d[2]); b.innerHTML = arrow(d[0]); b.setAttribute('aria-label', d[1]); bar.appendChild(b);
    });
    var rack = el('div', 'bh-rack'); bar.appendChild(rack);
    var tools = [['', 'Scroll'], ['p', 'Write'], ['u', 'Underline'], ['h', 'Highlight'], ['e', 'Erase']].map(function (d) {
      var b = btn('bh-tool', '', function () { body.pick(d[0]); });
      b.innerHTML = ICONS[d[0]]; b.setAttribute('aria-label', d[1]); b.dataset.tool = d[0]; rack.appendChild(b); return b;
    });
    body.pick = function (name) {
      tool = name; if (name && name !== 'e') drawTool = name;
      pick(tools, tools.find(function (b) { return b.dataset.tool === name; }));
    };
    var grid = el('div', 'bh-colors'); bar.appendChild(grid);
    var colors = ['#111111', '#1565c0', '#2e7d32', '#f9a825', '#d32f2f', '#8e24aa'].map(function (c) {
      var b = btn('bh-color', '', function () { color = c; pick(colors, b); rack.style.color = c; });
      b.style.background = c; b.dataset.c = c; b.setAttribute('aria-label', 'Colour ' + c); grid.appendChild(b); return b;
    });
    pick(colors, colors.find(function (b) { return b.dataset.c === color; }));
    rack.style.color = color;
    body.pick(tool);
    if (!uid()) bar.appendChild(el('small', '', 'Sign in to sync notes'));
    root.insertBefore(bar, body);                       // below the title
  }

  function t() { try { return T[secLang('sv') === 'hi' ? 'hi' : 'bn']; } catch (e) { return T.bn; } }
  function el(tag, cls, text) { var e = document.createElement(tag); if (cls) e.className = cls; if (text != null) e.textContent = text; return e; }
  function btn(cls, text, fn) { var b = el('button', cls, text); b.type = 'button'; b.onclick = fn; return b; }

  // Cache first; otherwise network, keeping a copy.
  async function cached(url) {
    var c = await caches.open(CACHE), hit = await c.match(url);
    if (hit) return hit;
    var res = await fetch(url);
    if (!res.ok) throw new Error('HTTP ' + res.status);
    await c.put(url, res.clone());
    return res;
  }

  function parse(text) {
    var lines = text.split(/\r?\n/).filter(Boolean), out = [];
    for (var i = 0; i + 1 < lines.length; i += 2) {
      var name = lines[i].replace(/^\d+ - /, '').replace(/\.pdf$/i, ''), m = name.match(/স্কন্ধ\s*(\d+)/);
      out.push({ id: parseInt(lines[i], 10) || i / 2 + 1, name: name, url: lines[i + 1], sk: m ? Number(m[1]) : 0 });
    }
    return out;
  }
  // GitHub file listing → chapters of one book. Ids start at 1000 so notes never clash with the Bhagavatam.
  function parseFolder(files, nums) {
    return files.map(function (f) {
      var m = f.name.match(/^(\d+)_(.*)\.pdf$/i);
      if (!m || +m[1] < nums[0] || +m[1] > nums[1]) return null;
      var name = m[2].replace(/^\d\s?(?=[\u0980-\u09FF])/, '').replace(/ _ /g, ' · ').replace(/_/g, ' ');
      return { id: 1000 + +m[1], name: name, url: f.download_url, sk: 0 };
    }).filter(Boolean).sort(function (a, b) { return a.id - b.id; });
  }
  // Newest listing when online, the saved one when offline.
  async function folder() {
    var c = await caches.open(CACHE);
    try {
      var res = await fetch(GEETA);
      if (!res.ok) throw new Error('HTTP ' + res.status);
      await c.put(GEETA, res.clone());
      return res.json();
    } catch (e) {
      var hit = await c.match(GEETA);
      if (!hit) throw e;
      return hit.json();
    }
  }
  async function loadIndex(book) {
    if (!book.list) {
      var list = book.nums ? parseFolder(await folder(), book.nums) : parse(await (await cached(INDEX)).text());
      if (!list.length) throw new Error('empty list');
      book.list = list;
    }
    chapters = book.list;
    var keys = await (await caches.open(CACHE)).keys();
    saved = new Set(keys.map(function (r) { return r.url; }));
  }
  function has(ch) { return saved.has(new URL(ch.url).href); }

  function loadPdfJs() {
    if (pdfReady) return pdfReady;
    pdfReady = (async function () {
      async function blobUrl(file) {
        var text = await (await cached(PDFJS + file)).text();
        return URL.createObjectURL(new Blob([text], { type: 'text/javascript' }));
      }
      var lib = await blobUrl('pdf.min.js'), worker = await blobUrl('pdf.worker.min.js');
      if (!window.pdfjsLib) await new Promise(function (ok, no) {
        var s = document.createElement('script'); s.src = lib; s.onload = ok; s.onerror = no; document.head.appendChild(s);
      });
      window.pdfjsLib.GlobalWorkerOptions.workerSrc = worker;
    })().catch(function (e) { pdfReady = null; throw e; });
    return pdfReady;
  }

  async function download(list) {
    if (job) return;
    var me = job = { done: 0, total: 0, failed: 0, stop: new AbortController() };
    var todo = list.filter(function (c) { return !has(c); });
    me.total = todo.length; refresh();
    try {
      if (navigator.storage && navigator.storage.persist) navigator.storage.persist();
      await loadPdfJs();                       // the reader must work offline too
      var cache = await caches.open(CACHE);
      for (var i = 0; i < todo.length && !me.stop.signal.aborted; i++) {
        try {
          var res = await fetch(todo[i].url, { signal: me.stop.signal });
          if (!res.ok) throw new Error('HTTP ' + res.status);
          await cache.put(todo[i].url, res);
          saved.add(new URL(todo[i].url).href);
        } catch (e) {
          if (me.stop.signal.aborted) break;
          me.failed++;
          if (e.name === 'QuotaExceededError') { say('Storage full'); break; }
        }
        me.done++; refresh();
      }
    } catch (e) { say(t().err); }
    job = null;
    if (me.failed) say(me.failed + t().fail);
    refresh();
  }
  function say(msg) { if (window.toast) window.toast(msg); }
  async function remove(list) {
    if (job || !window.confirm(t().askDel)) return;
    var c = await caches.open(CACHE);
    for (var i = 0; i < list.length; i++) { await c.delete(list[i].url); saved.delete(new URL(list[i].url).href); }
    refresh();
  }

  function actions(body, list, label, confirmFirst) {
    var n = list.filter(has).length;
    if (job) {
      body.appendChild(el('div', 'bh-info', '⬇ ' + job.done + ' / ' + job.total));
      body.appendChild(btn('bh-act', t().stop, function () { job.stop.abort(); }));
      return;
    }
    body.appendChild(el('div', 'bh-info', t().off + ': ' + n + ' / ' + list.length));
    if (n < list.length) body.appendChild(btn('bh-act', label, function () { if (!confirmFirst || window.confirm(confirmFirst === true ? t().ask : confirmFirst)) download(list); }));
    if (n) body.appendChild(btn('bh-act', t().del, function () { remove(list); }));
  }

  function markRow(body) {
    body.appendChild(btn('bh-row', '🔖 ' + t().marks + '  (' + markList().length + ')', function () { go({ title: t().marks, draw: bookmarks }); }));
  }
  function skandhas(body) {
    markRow(body);
    actions(body, chapters, t().all, true);
    var groups = [...new Set(chapters.map(function (c) { return c.sk; }))].sort(function (a, b) { return a - b; });
    groups.forEach(function (sk) {
      var list = chapters.filter(function (c) { return c.sk === sk; });
      var name = sk ? t().sk + ' ' + sk : '—';
      var mark = list.every(has) ? ' ✓' : '';
      body.appendChild(btn('bh-row', name + mark + '  (' + list.length + ')', function () { go({ title: name, draw: function (b) { chapterList(b, list); } }); }));
    });
  }
  function chapterList(body, list, label, confirmFirst) {
    actions(body, list, label || t().one, confirmFirst);
    list.forEach(function (ch) {
      var row = el('div', 'bh-line');
      row.appendChild(btn('bh-row', ch.name, function () { openChapter(ch); }));
      var d = btn('bh-dl', has(ch) ? '✓' : '⬇', function () { if (!has(ch)) download([ch]); });
      d.setAttribute('aria-label', has(ch) ? t().off : t().file);
      row.appendChild(d); body.appendChild(row);
    });
  }

  function hindiHome(body) {
    markRow(body);
    actions(body, HINDI, '⬇ दोनों खण्ड डाउनलोड (लगभग 27 MB)');
    HINDI.forEach(function (vol) {
      body.appendChild(el('div', 'bh-info', vol.name));
      vol.groups.forEach(function (group) {
        body.appendChild(btn('bh-row', group[0] + '  (' + group[1].length + ')', function () {
          go({ title: group[0], draw: function (b) { hindiChapters(b, vol, group[1]); } });
        }));
      });
    });
  }
  function hindiChapters(body, vol, list) {
    actions(body, [vol], '⬇ यह खण्ड डाउनलोड');
    list.forEach(function (c) {
      body.appendChild(btn('bh-row', c[0], function () {
        try { localStorage.setItem('bh-page:' + vol.url, c[1] - 1); } catch (e) {}
        openChapter(vol);
      }));
    });
  }

  function reader(body, ch) {
    var alive = true, doc = null, task = null, io = null, key = 'bh-page:' + ch.url;
    cleanup = function () { alive = false; if (io) io.disconnect(); if (task) task.destroy(); };
    var status = el('div', 'bh-info', t().load); body.appendChild(status);
    var undoList = [], g = null;
    var store = notes(ch, function () { if (alive && g) g.repaintAll(); });
    g = gestures(body, store, undoList);
    var here = 1;
    var mark = btn('bh-back', '🔖', function () { setMark(ch, here, !marked(ch, here)); showMark(); });
    mark.setAttribute('aria-label', 'Bookmark this page');
    function showMark() { var on = marked(ch, here); mark.classList.toggle('on', on); mark.setAttribute('aria-pressed', on); }
    undoList.redo = [];
    var turnKey = 'bh-turn:' + ch.url;                 // some scans are upside down
    var flipped = ch.id >= 1004 && ch.id <= 1006;       // Gita chapters 1-3 (files 04-06) are scanned upside down
    try { var chosen = localStorage.getItem(turnKey); if (chosen !== null) flipped = chosen === '1'; } catch (e) {}
    body.classList.toggle('bh-turned', flipped);
    var turn = btn('bh-back', '', function () {
      var on = body.classList.toggle('bh-turned');
      try { localStorage.setItem(turnKey, on ? '1' : '0'); } catch (e) {}
    });
    turn.innerHTML = arrow('M19 12a7 7 0 11-2.5-5.4M17 2v5h-5');
    turn.setAttribute('aria-label', 'Turn page upside down');
    root.firstChild.appendChild(turn);
    root.firstChild.appendChild(mark);
    toolbar(store, undoList, g, body);
    (async function () {
      await loadPdfJs();
      var c = await caches.open(CACHE), hit = await c.match(ch.url);
      var src = hit ? { data: await hit.arrayBuffer() } : { url: ch.url };
      src.isEvalSupported = false;
      if (!alive) return;
      task = window.pdfjsLib.getDocument(src);
      task.onProgress = function (p) { if (p.total) status.textContent = t().load + ' ' + Math.min(100, Math.round(p.loaded / p.total * 100)) + '%'; };
      doc = await task.promise;
      if (!alive) return;
      var start = 0; try { start = Number(localStorage.getItem(key)) || 0; } catch (e) {}
      var v1 = (await doc.getPage(Math.min(start, doc.numPages - 1) + 1)).getViewport({ scale: 1 }), pages = [];
      status.remove();
      io = new IntersectionObserver(function (es) {
        es.forEach(function (en) {
          var box = en.target;
          box.dataset.on = en.isIntersecting ? '1' : '';
          if (!en.isIntersecting) { box.textContent = ''; return; }      // free memory
          draw(box).catch(function () {});
        });
      }, { root: body, rootMargin: '800px 0px' });
      async function draw(box) {
        var page = await doc.getPage(Number(box.dataset.n));
        if (!alive || !box.dataset.on || box.firstChild) return;
        var base = page.getViewport({ scale: 1 }), ratio = Math.min(window.devicePixelRatio || 1, 2);
        var vp = page.getViewport({ scale: Math.min(box.clientWidth * ratio, 2000) / base.width });
        var cv = document.createElement('canvas'); cv.width = vp.width; cv.height = vp.height;
        box.style.aspectRatio = base.width + ' / ' + base.height;
        box.appendChild(cv);
        var ink = el('canvas', 'bh-ink'); ink.width = cv.width; ink.height = cv.height;
        box.appendChild(ink); g.repaint(box);
        await page.render({ canvasContext: cv.getContext('2d'), viewport: vp }).promise;
      }
      body.redraw = function () { pages.forEach(function (p) { io.unobserve(p); p.textContent = ''; io.observe(p); }); };
      for (var n = 1; n <= doc.numPages; n++) {
        var box = el('div', 'bh-page'); box.dataset.n = n; box.style.aspectRatio = v1.width + ' / ' + v1.height;
        body.appendChild(box); pages.push(box); io.observe(box);
      }
      store.load(doc.numPages).catch(function () { say('Could not open saved notes'); });
      var last = 0; try { last = Number(localStorage.getItem(key)) || 0; } catch (e) {}
      if (pages[last]) body.scrollTop = pages[last].offsetTop - body.offsetTop;
      here = pages[last] ? last + 1 : 1; showMark();
      body.onscroll = function () {
        var y = body.scrollTop + body.offsetTop + 40, i = 0;
        while (i + 1 < pages.length && pages[i + 1].offsetTop <= y) i++;
        here = i + 1; showMark();
        try { localStorage.setItem(key, i); } catch (e) {}
      };
    })().catch(function () {
      if (!alive) return;
      status.textContent = t().err;
      body.appendChild(btn('bh-act', t().retry, render));
    });
  }

  // Views form a stack mirrored in browser history, so the Android back button steps back.
  function go(view) { stack.push(view); history.pushState({ bh: stack.length }, ''); render(); }
  function refresh() { var v = stack[stack.length - 1]; if (v && !v.chapter) render(true); }
  function render(keepScroll) {
    if (cleanup) { cleanup(); cleanup = null; }
    var view = stack[stack.length - 1];
    if (!view) { if (root) { root.remove(); root = null; } return; }
    if (!root) {
      root = el('div'); root.id = 'bh'; document.body.appendChild(root);
      ['touchstart', 'touchmove', 'touchend'].forEach(function (n) { root.addEventListener(n, function (e) { e.stopPropagation(); }); });
    }
    var y = keepScroll === true && root.lastChild ? root.lastChild.scrollTop : 0;
    root.textContent = '';
    var head = el('div', 'bh-head'), body = el('div', 'bh-body');
    head.appendChild(btn('bh-back', '←', function () { history.back(); }));
    head.appendChild(el('span', '', view.title));
    root.appendChild(head); root.appendChild(body);
    view.draw(body);
    body.scrollTop = y;
  }
  window.addEventListener('popstate', function (e) {
    var depth = (e.state && e.state.bh) || 0;
    if (stack.length > depth) { stack.length = depth; render(); }
  });

  var css = document.createElement('style');
  css.textContent = '#bh{position:fixed;inset:0;z-index:100000;background:#120d08;color:#ffe9b0;display:flex;flex-direction:column;padding-top:env(safe-area-inset-top,0px);padding-bottom:env(safe-area-inset-bottom,0px);font-family:"Hind Siliguri",sans-serif}' +
    '.bh-head{display:flex;align-items:center;gap:10px;padding:10px;border-bottom:1px solid #5a4314}.bh-head span{flex:1;font-weight:700}' +
    '.bh-back,.bh-dl{min-width:44px;height:44px;border-radius:10px;border:1px solid #8a6a1f;background:#2a1d0c;color:#ffd700;font-size:20px}' +
    '.bh-body{flex:1;overflow:auto;padding:10px}.bh-info{text-align:center;margin:8px}' +
    '.bh-act,.bh-row{width:100%;margin:5px 0;padding:13px;border-radius:12px;font:inherit;font-size:16px}' +
    '.bh-act{border:0;background:#e6a800;color:#1b1204;font-weight:700}.bh-row{border:1px solid #6b5119;background:#20170b;color:#ffe9b0;text-align:left}' +
    '.bh-line{display:flex;gap:8px;align-items:center}.bh-page{position:relative;width:var(--bh-zoom,100%);margin:0 auto 8px;background:#fff}.bh-page canvas{width:100%;display:block}.bh-page .bh-ink{position:absolute;left:0;top:0;height:100%}' +
    '.bh-body{touch-action:pan-x pan-y;-webkit-user-select:none;user-select:none;-webkit-touch-callout:none}' +
    '.bh-tools{display:flex;flex-wrap:wrap;justify-content:center;gap:6px;align-items:center;margin:4px 6px 6px;padding:0 8px;background:#1c1c1e;border:1px solid #3a3a3c;border-radius:28px;color:#eee}' +
    '.bh-rack{display:flex;gap:2px;height:66px;overflow:hidden}.bh-tool{width:34px;height:66px;padding:0;border:0;background:none;color:inherit;display:flex;justify-content:center;align-items:flex-start}' +
    '.bh-tool svg{transform:translateY(18px);transition:transform .18s}.bh-tool.on svg{transform:translateY(2px)}' +
    '.bh-round{width:34px;height:34px;padding:0;border:0;border-radius:50%;background:#3a3a3c;color:#fff;font-size:18px}' +
    '.bh-colors{display:grid;grid-template-columns:repeat(3,26px);gap:6px}.bh-color{width:26px;height:26px;padding:0;border-radius:50%;border:2px solid #555}.bh-color.on{border-color:#fff;box-shadow:0 0 0 2px #fff}' +
    '.bh-head .on{background:#e6a800}.bh-turned .bh-page{transform:rotate(180deg)}.bh-round,.bh-head button{display:flex;align-items:center;justify-content:center}';
  document.head.appendChild(css);

  window.Bhagavatam = {
    // The book cards shown at the top of the Brahma Madhva Gaudiya folder.
    card: function (list) {
      BOOKS.forEach(function (book) {
        var title = t() === T.hi ? book.hi : book.bn;
        var c = el('div', 'st-card');
        c.appendChild(el('div', 'st-name', title));
        c.appendChild(el('div', 'st-sub', book.nums ? t().sub.replace(/^.*?·\s*/, '') : t().sub));
        var row = el('div', 'st-row'); c.appendChild(row);
        row.appendChild(btn('st-open-btn', t().open, async function () {
          var b = this; b.disabled = true;
          try {
            await loadIndex(book); await loadMarks(refresh);
            go({ title: title, draw: !book.nums ? skandhas : function (body) { markRow(body); chapterList(body, book.list, t().whole, t().askBook); } });
          } catch (e) { say(t().err); }
          b.disabled = false;
        }));
        list.appendChild(c);
      });
    },
    // Hindi readers only; used in the Sri Krishna and Radha Vallabh folders.
    hindiCard: function (list) {
      if (t() !== T.hi) return;
      var title = 'श्रीमद्भागवत महापुराण';
      var c = el('div', 'st-card');
      c.appendChild(el('div', 'st-name', title));
      c.appendChild(el('div', 'st-sub', 'संस्कृत-हिन्दी · स्कन्ध एवं अध्याय'));
      var row = el('div', 'st-row'); c.appendChild(row);
      row.appendChild(btn('st-open-btn', t().open, async function () {
        var b = this; b.disabled = true;
        try {
          chapters = HINDI;
          var keys = await (await caches.open(CACHE)).keys();
          saved = new Set(keys.map(function (r) { return r.url; }));
          await loadMarks(refresh);
          go({ title: title, draw: hindiHome });
        } catch (e) { say(t().err); }
        b.disabled = false;
      }));
      list.appendChild(c);
    },
    _parse: parse
  };
})();
