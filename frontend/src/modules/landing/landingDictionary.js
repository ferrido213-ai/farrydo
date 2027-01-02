/**
 * Hindi and Gujarati for the marketing site, one line per phrase:
 *   English | Hindi | Gujarati
 *
 * The English column must match the text on the page (case and spacing are
 * ignored). A phrase that is not listed simply stays in English, so when a
 * Website Content text is reworded in the admin panel, add its new wording here.
 */
const ROWS = `
Ride Easy, Arrive Happy|आसान सफर, खुशी से पहुँचें|સરળ સફર, ખુશીથી પહોંચો
Ride Easy.|सफर आसान।|સફર સરળ.
Arrive Happy.|पहुँचें खुशी से।|પહોંચો ખુશીથી.
Home|होम|હોમ
About Us|हमारे बारे में|અમારા વિશે
Services|सेवाएँ|સેવાઓ
Corporate|कॉर्पोरेट|કોર્પોરેટ
Partner|पार्टनर|પાર્ટનર
Driver|ड्राइवर|ડ્રાઇવર
Advertise|विज्ञापन|જાહેરાત
Contact Us|संपर्क करें|સંપર્ક કરો
Book a Ride|राइड बुक करें|રાઇડ બુક કરો
Now live in|अब उपलब्ध:|હવે ઉપલબ્ધ:
Now Live In:|अब उपलब्ध:|હવે ઉપલબ્ધ:
Bengaluru · Mangaluru · Hubballi|बेंगलुरु · मंगलुरु · हुब्बल्ली|બેંગલુરુ · મેંગલુરુ · હુબલ્લી
Bengaluru|बेंगलुरु|બેંગલુરુ
Mangaluru|मंगलुरु|મેંગલુરુ
Hubballi|हुब्बल्ली|હુબલ્લી
Surat|सूरत|સુરત
Mumbai|मुंबई|મુંબઈ
Delhi NCR|दिल्ली NCR|દિલ્હી NCR
Hyderabad|हैदराबाद|હૈદરાબાદ
Chennai|चेन्नई|ચેન્નઈ
Premium rides, verified drivers and 24x7 support with our dedicated ride coordinators.|प्रीमियम राइड, सत्यापित ड्राइवर और हमारे समर्पित राइड कोऑर्डिनेटर के साथ 24x7 सहायता।|પ્રીમિયમ રાઇડ, ચકાસાયેલા ડ્રાઇવર અને અમારા સમર્પિત રાઇડ કોઓર્ડિનેટર સાથે 24x7 સહાય.
Download App|ऐप डाउनलोड करें|એપ ડાઉનલોડ કરો
Verified Drivers|सत्यापित ड्राइवर|ચકાસાયેલા ડ્રાઇવર
Live Tracking|लाइव ट्रैकिंग|લાઇવ ટ્રેકિંગ
24x7 Support|24x7 सहायता|24x7 સહાય
Secure Payments|सुरक्षित भुगतान|સુરક્ષિત પેમેન્ટ
Follow every turn|हर मोड़ पर नज़र रखें|દરેક વળાંક પર નજર રાખો
Verified captains|सत्यापित कैप्टन|ચકાસાયેલા કેપ્ટન
Police-checked drivers|पुलिस द्वारा जाँचे गए ड्राइवर|પોલીસ તપાસ થયેલા ડ્રાઇવર
City Ride|सिटी राइड|સિટી રાઇડ
Outstation|आउटस्टेशन|આઉટસ્ટેશન
Airport|एयरपोर्ट|એરપોર્ટ
Pickup|पिकअप|પિકઅપ
Drop|ड्रॉप|ડ્રોપ
When|कब|ક્યારે
Now|अभी|હમણાં
Passengers|यात्री|મુસાફરો
Where from?|कहाँ से?|ક્યાંથી?
Where to?|कहाँ तक?|ક્યાં સુધી?
Find My Ride|मेरी राइड खोजें|મારી રાઇડ શોધો
How It Works|यह कैसे काम करता है|આ કેવી રીતે કામ કરે છે
Three taps to|बस तीन टैप में|ફક્ત ત્રણ ટેપમાં
arrive happy|खुशी से पहुँचें|ખુશીથી પહોંચો
Set your pickup|अपना पिकअप चुनें|તમારું પિકઅપ પસંદ કરો
Pick a city ride, outstation trip or airport transfer and drop your pin.|सिटी राइड, आउटस्टेशन ट्रिप या एयरपोर्ट ट्रांसफर चुनें और अपनी लोकेशन डालें।|સિટી રાઇડ, આઉટસ્ટેશન ટ્રિપ કે એરપોર્ટ ટ્રાન્સફર પસંદ કરો અને તમારું લોકેશન મૂકો.
Meet your captain|अपने कैप्टन से मिलें|તમારા કેપ્ટનને મળો
A verified, police-checked driver is assigned and you track them live.|आपको सत्यापित और पुलिस द्वारा जाँचा गया ड्राइवर मिलता है, जिसे आप लाइव ट्रैक कर सकते हैं।|તમને ચકાસાયેલો અને પોલીસ તપાસ થયેલો ડ્રાઇવર મળે છે, જેને તમે લાઇવ ટ્રેક કરી શકો છો.
Sit back, ride easy, and pay the fare you were shown - no surprises.|आराम से बैठें, सफर का आनंद लें और वही किराया दें जो दिखाया गया था।|આરામથી બેસો, સફરનો આનંદ લો અને બતાવેલું જ ભાડું ચૂકવો.
What We Move|हमारी सेवाएँ|અમારી સેવાઓ
Rides for every plan|हर ज़रूरत के लिए राइड|દરેક જરૂરિયાત માટે રાઇડ
All services|सभी सेवाएँ|બધી સેવાઓ
Bike Taxi|बाइक टैक्सी|બાઇક ટેક્સી
Fast & affordable rides to reach your destination quickly.|मंज़िल तक जल्दी पहुँचने के लिए तेज़ और किफायती राइड।|મંઝિલે ઝડપથી પહોંચવા માટે ઝડપી અને પોસાય તેવી રાઇડ.
Auto Rickshaw|ऑटो रिक्शा|ઓટો રિક્ષા
Auto Ride|ऑटो राइड|ઓટો રાઇડ
Affordable and convenient auto rides for your everyday travel.|रोज़ के सफर के लिए किफायती और सुविधाजनक ऑटो राइड।|રોજની મુસાફરી માટે પોસાય તેવી અને અનુકૂળ ઓટો રાઇડ.
Car Taxi|कार टैक्सी|કાર ટેક્સી
Comfortable and convenient car rides for city travel and longer journeys.|शहर और लंबे सफर के लिए आरामदायक और सुविधाजनक कार राइड।|શહેર અને લાંબી મુસાફરી માટે આરામદાયક અને અનુકૂળ કાર રાઇડ.
Out Station|आउटस्टेशन|આઉટસ્ટેશન
Book comfortable and affordable rides for trips between cities and long-distance journeys.|एक शहर से दूसरे शहर और लंबी दूरी के लिए आरामदायक और किफायती राइड बुक करें।|એક શહેરથી બીજા શહેર અને લાંબા અંતર માટે આરામદાયક અને પોસાય તેવી રાઇડ બુક કરો.
Car Rent|किराये पर कार|ભાડે કાર
Rent a car for flexible, comfortable and convenient travel at your own pace.|अपनी सुविधा और अपनी रफ्तार से घूमने के लिए कार किराये पर लें।|તમારી અનુકૂળતા અને તમારી ગતિએ ફરવા માટે કાર ભાડે લો.
Parcel & Goods|पार्सल और सामान|પાર્સલ અને સામાન
Fast and reliable parcel delivery for your everyday needs.|रोज़ की ज़रूरतों के लिए तेज़ और भरोसेमंद पार्सल डिलीवरी।|રોજની જરૂરિયાતો માટે ઝડપી અને ભરોસાપાત્ર પાર્સલ ડિલિવરી.
The Difference|हममें क्या अलग है|અમારામાં શું અલગ છે
Why riders choose Ferrido|यात्री Ferrido क्यों चुनते हैं|મુસાફરો Ferrido કેમ પસંદ કરે છે
A ride is only easy when everything around it is - the booking, the driver, the price and the help when you need it.|सफर तभी आसान होता है जब सब कुछ आसान हो: बुकिंग, ड्राइवर, किराया और ज़रूरत पड़ने पर मदद।|સફર ત્યારે જ સરળ બને જ્યારે બધું સરળ હોય: બુકિંગ, ડ્રાઇવર, ભાડું અને જરૂર પડે ત્યારે મદદ.
Book your first ride|अपनी पहली राइड बुक करें|તમારી પહેલી રાઇડ બુક કરો
Dedicated Ride Coordinator|समर्पित राइड कोऑर्डिनेटर|સમર્પિત રાઇડ કોઓર્ડિનેટર
Our team stays connected with you, every step.|हमारी टीम हर कदम पर आपके साथ जुड़ी रहती है।|અમારી ટીમ દરેક પગલે તમારી સાથે જોડાયેલી રહે છે.
Verified & Trained Drivers|सत्यापित और प्रशिक्षित ड्राइवर|ચકાસાયેલા અને તાલીમ પામેલા ડ્રાઇવર
Professional drivers for your safe journey.|आपके सुरक्षित सफर के लिए पेशेवर ड्राइवर।|તમારી સલામત મુસાફરી માટે વ્યાવસાયિક ડ્રાઇવર.
Live Tracking & Safety|लाइव ट्रैकिंग और सुरक्षा|લાઇવ ટ્રેકિંગ અને સલામતી
Real-time tracking and SOS button for safety.|सुरक्षा के लिए रियल-टाइम ट्रैकिंग और SOS बटन।|સલામતી માટે રિયલ-ટાઇમ ટ્રેકિંગ અને SOS બટન.
Transparent Pricing|पारदर्शी किराया|પારદર્શક ભાડું
No hidden charges, what you see is what you pay.|कोई छिपा शुल्क नहीं, जो दिखता है वही देना है।|કોઈ છુપો ચાર્જ નહીં, જે દેખાય તે જ ચૂકવવાનું.
24x7 Customer Support|24x7 ग्राहक सहायता|24x7 ગ્રાહક સહાય
Call, WhatsApp or Chat - we are always here.|कॉल, WhatsApp या चैट: हम हमेशा यहाँ हैं।|કૉલ, WhatsApp કે ચેટ: અમે હંમેશા અહીં છીએ.
The Fleet|हमारे वाहन|અમારાં વાહનો
Pick your ride|अपनी राइड चुनें|તમારી રાઇડ પસંદ કરો
car|कार|કાર
auto|ऑटो|ઓટો
bike|बाइक|બાઇક
Sedan|सेडान|સેડાન
SUV / MUV|SUV / MUV|SUV / MUV
Mini / Compact|मिनी / कॉम्पैक्ट|મિની / કોમ્પેક્ટ
/km|/किमी|/કિમી
Book|बुक करें|બુક કરો
Who Drives You|आपके ड्राइवर|તમારા ડ્રાઇવર
Meet our captains|हमारे कैप्टन से मिलें|અમારા કેપ્ટનને મળો
Every Ferrido captain is background-verified, police-checked and rated by real riders.|हर Ferrido कैप्टन की पृष्ठभूमि और पुलिस जाँच होती है, और असली यात्री उन्हें रेटिंग देते हैं।|દરેક Ferrido કેપ્ટનની પૃષ્ઠભૂમિ અને પોલીસ તપાસ થાય છે, અને સાચા મુસાફરો તેમને રેટિંગ આપે છે.
Become a captain|कैप्टन बनें|કેપ્ટન બનો
Top Driver|टॉप ड्राइवर|ટોપ ડ્રાઇવર
Verified|सत्यापित|ચકાસાયેલ
Coverage|हमारा क्षेत्र|અમારો વિસ્તાર
Where you'll find us|हम यहाँ मिलेंगे|અમે અહીં મળીશું
Get directions|रास्ता देखें|રસ્તો જુઓ
Head Office & Launch City|मुख्य कार्यालय और पहला शहर|મુખ્ય ઓફિસ અને પહેલું શહેર
Coastal Karnataka Operations|तटीय कर्नाटक में सेवा|દરિયાકાંઠાના કર્ણાટકમાં સેવા
North Karnataka Operations|उत्तर कर्नाटक में सेवा|ઉત્તર કર્ણાટકમાં સેવા
Trusted by hotels, airports & malls|होटल, एयरपोर्ट और मॉल का भरोसा|હોટેલ, એરપોર્ટ અને મોલનો વિશ્વાસ
For Businesses|व्यवसायों के लिए|વ્યવસાયો માટે
Advertise with Ferrido|Ferrido के साथ विज्ञापन करें|Ferrido સાથે જાહેરાત કરો
Put your brand in front of thousands of daily riders - across our apps, website, home banners, booking screens and push notifications.|अपने ब्रांड को रोज़ हज़ारों यात्रियों तक पहुँचाएँ: हमारे ऐप, वेबसाइट, होम बैनर, बुकिंग स्क्रीन और नोटिफिकेशन पर।|તમારી બ્રાન્ડને રોજ હજારો મુસાફરો સુધી પહોંચાડો: અમારી એપ, વેબસાઇટ, હોમ બેનર, બુકિંગ સ્ક્રીન અને નોટિફિકેશન પર.
Explore ad options|विज्ञापन के विकल्प देखें|જાહેરાતના વિકલ્પો જુઓ
Get the app|ऐप पाएँ|એપ મેળવો
Ride easy from your|आसान सफर, सीधे आपकी|સરળ સફર, સીધી તમારા
pocket|जेब से|ખિસ્સામાંથી
Book rides in seconds, track drivers live, and manage invoices with the Ferrido app.|Ferrido ऐप से कुछ ही सेकंड में राइड बुक करें, ड्राइवर को लाइव ट्रैक करें और बिल देखें।|Ferrido એપથી થોડી જ સેકન્ડમાં રાઇડ બુક કરો, ડ્રાઇવરને લાઇવ ટ્રેક કરો અને બિલ જુઓ.
GET IT ON|यहाँ से पाएँ|અહીંથી મેળવો
Download on the|यहाँ से डाउनलोड करें|અહીંથી ડાઉનલોડ કરો
Ferrido is a premium cab booking platform providing safe, transparent, and 24x7 verified rides — now live in Bengaluru, Mangaluru and Hubballi.|Ferrido एक प्रीमियम कैब बुकिंग प्लेटफ़ॉर्म है जो सुरक्षित, पारदर्शी और 24x7 सत्यापित राइड देता है। अब बेंगलुरु, मंगलुरु और हुब्बल्ली में उपलब्ध।|Ferrido એક પ્રીમિયમ કેબ બુકિંગ પ્લેટફોર્મ છે જે સલામત, પારદર્શક અને 24x7 ચકાસાયેલી રાઇડ આપે છે. હવે બેંગલુરુ, મેંગલુરુ અને હુબલ્લીમાં ઉપલબ્ધ.
Call us:|कॉल करें:|કૉલ કરો:
Call us|कॉल करें|કૉલ કરો
Email:|ईमेल:|ઈમેલ:
Email|ईमेल|ઈમેલ
Phone|फ़ोन|ફોન
Office:|कार्यालय:|ઓફિસ:
Office|कार्यालय|ઓફિસ
Quick Links|ज़रूरी लिंक|ઝડપી લિંક
Our Services|हमारी सेवाएँ|અમારી સેવાઓ
Corporate Travel|कॉर्पोरेट यात्रा|કોર્પોરેટ મુસાફરી
Partner With Us|हमारे पार्टनर बनें|અમારા પાર્ટનર બનો
Attach Driver/Cab|ड्राइवर/कैब जोड़ें|ડ્રાઇવર/કેબ જોડો
Cab Services|कैब सेवाएँ|કેબ સેવાઓ
City Ride (Local Cabs)|सिटी राइड (लोकल कैब)|સિટી રાઇડ (લોકલ કેબ)
Airport Pickup & Drop|एयरपोर्ट पिकअप और ड्रॉप|એરપોર્ટ પિકઅપ અને ડ્રોપ
Outstation One-Way & Roundtrip|आउटस्टेशन एक तरफ़ा और आना-जाना|આઉટસ્ટેશન વન-વે અને રાઉન્ડ ટ્રિપ
Premium Executive Sedans|प्रीमियम एग्जीक्यूटिव सेडान|પ્રીમિયમ એક્ઝિક્યુટિવ સેડાન
Premium Sedan|प्रीमियम सेडान|પ્રીમિયમ સેડાન
SUV & Innova Crysta|SUV और Innova Crysta|SUV અને Innova Crysta
Hotel & Mall Pickup|होटल और मॉल पिकअप|હોટેલ અને મોલ પિકઅપ
Hotel Pickup & Transfers|होटल पिकअप और ट्रांसफर|હોટેલ પિકઅપ અને ટ્રાન્સફર
Mall Pickup & Shopping Rides|मॉल पिकअप और शॉपिंग राइड|મોલ પિકઅપ અને શોપિંગ રાઇડ
Outstation Travel|आउटस्टेशन यात्रा|આઉટસ્ટેશન મુસાફરી
24x7 Live SOS|24x7 लाइव SOS|24x7 લાઇવ SOS
© 2026 Ferrido Technologies Pvt Ltd. All Rights Reserved.|© 2026 Ferrido Technologies Pvt Ltd. सर्वाधिकार सुरक्षित।|© 2026 Ferrido Technologies Pvt Ltd. સર્વાધિકાર સુરક્ષિત.
Privacy Policy|गोपनीयता नीति|ગોપનીયતા નીતિ
Terms of Service|सेवा की शर्तें|સેવાની શરતો
Refund & Cancellation|रिफंड और कैंसिलेशन|રિફંડ અને કેન્સલેશન
Photo Credits|फ़ोटो क्रेडिट|ફોટો ક્રેડિટ
Toggle navigation|मेन्यू खोलें|મેનુ ખોલો
Chat with Ferrido support on WhatsApp|WhatsApp पर Ferrido सहायता से बात करें|WhatsApp પર Ferrido સહાય સાથે વાત કરો
About Ferrido|Ferrido के बारे में|Ferrido વિશે
Redefining Premium Cab Services Across Karnataka|पूरे कर्नाटक में प्रीमियम कैब सेवा को नई पहचान|સમગ્ર કર્ણાટકમાં પ્રીમિયમ કેબ સેવાને નવી ઓળખ
Built on trust, safety, and reliability. Seamless city, outstation and airport rides — now live in Bengaluru, Mangaluru and Hubballi.|भरोसे, सुरक्षा और विश्वसनीयता पर बना। शहर, आउटस्टेशन और एयरपोर्ट के लिए आसान राइड, अब बेंगलुरु, मंगलुरु और हुब्बल्ली में।|વિશ્વાસ, સલામતી અને ભરોસા પર બનેલું. શહેર, આઉટસ્ટેશન અને એરપોર્ટ માટે સરળ રાઇડ, હવે બેંગલુરુ, મેંગલુરુ અને હુબલ્લીમાં.
Successful Rides|सफल राइड|સફળ રાઇડ
Customer Rating|ग्राहक रेटिंग|ગ્રાહક રેટિંગ
Launch Cities|हमारे शहर|અમારાં શહેરો
Our Story & Mission|हमारी कहानी और लक्ष्य|અમારી કહાણી અને ધ્યેય
Ferrido was founded with a clear mission: to eliminate ride cancellations, surge pricing shocks, and unverified driver risks for travelers in Karnataka.|Ferrido एक साफ़ लक्ष्य के साथ शुरू हुआ: कर्नाटक के यात्रियों के लिए राइड कैंसिल होने, अचानक बढ़े किराये और बिना जाँच वाले ड्राइवरों की परेशानी खत्म करना।|Ferrido એક સ્પષ્ટ ધ્યેય સાથે શરૂ થયું: કર્ણાટકના મુસાફરો માટે રાઇડ કેન્સલ થવાની, અચાનક વધેલા ભાડાની અને ચકાસણી વગરના ડ્રાઇવરોની મુશ્કેલી દૂર કરવી.
Whether you need an early morning 4 AM airport cab in Bengaluru, an executive sedan for corporate travel, or a family SUV for an outstation weekend trip to Coorg, Ferrido ensures guaranteed on-time pickup with professional drivers.|बेंगलुरु में सुबह 4 बजे एयरपोर्ट कैब चाहिए, कॉर्पोरेट यात्रा के लिए एग्जीक्यूटिव सेडान, या परिवार के साथ कूर्ग जाने के लिए SUV, Ferrido पेशेवर ड्राइवरों के साथ समय पर पिकअप की गारंटी देता है।|બેંગલુરુમાં સવારે 4 વાગ્યે એરપોર્ટ કેબ જોઈએ, કોર્પોરેટ મુસાફરી માટે એક્ઝિક્યુટિવ સેડાન, કે પરિવાર સાથે કૂર્ગ જવા માટે SUV, Ferrido વ્યાવસાયિક ડ્રાઇવરો સાથે સમયસર પિકઅપની ગેરંટી આપે છે.
100% Guaranteed On-Time Pickups|100% समय पर पिकअप की गारंटी|100% સમયસર પિકઅપની ગેરંટી
Zero Cancellation Fees for Riders|यात्रियों के लिए कोई कैंसिलेशन शुल्क नहीं|મુસાફરો માટે કોઈ કેન્સલેશન ચાર્જ નહીં
Clean, Sanitized & Premium Fleet|साफ, सैनिटाइज़ और प्रीमियम वाहन|સ્વચ્છ, સેનિટાઇઝ્ડ અને પ્રીમિયમ વાહનો
Book Your Ride Now|अभी अपनी राइड बुक करें|હમણાં જ તમારી રાઇડ બુક કરો
Live Coordination Support|लाइव कोऑर्डिनेशन सहायता|લાઇવ કોઓર્ડિનેશન સહાય
Leadership|नेतृत्व|નેતૃત્વ
Meet the Founder|संस्थापक से मिलें|સ્થાપકને મળો
Meet the Founders|संस्थापकों से मिलें|સ્થાપકોને મળો
Founder & CEO|संस्थापक और CEO|સ્થાપક અને CEO
Our Presence|हमारी मौजूदगी|અમારી હાજરી
Office & Launch Cities|कार्यालय और हमारे शहर|ઓફિસ અને અમારાં શહેરો
Head Office|मुख्य कार्यालय|મુખ્ય ઓફિસ
View on Google Maps|Google Maps पर देखें|Google Maps પર જુઓ
The Pillars of Ferrido|Ferrido के आधार स्तंभ|Ferrido ના આધારસ્તંભ
Safety First|सुरक्षा सबसे पहले|સલામતી સૌથી પહેલાં
All vehicles are equipped with real-time GPS tracking, dual dash cams, and SOS emergency buttons monitored 24x7 by our command center.|सभी वाहनों में रियल-टाइम GPS ट्रैकिंग, डुअल डैश कैम और SOS इमरजेंसी बटन हैं, जिन पर हमारा कमांड सेंटर 24x7 नज़र रखता है।|બધાં વાહનોમાં રિયલ-ટાઇમ GPS ટ્રેકિંગ, ડ્યુઅલ ડેશ કેમ અને SOS ઇમરજન્સી બટન છે, જેના પર અમારું કમાન્ડ સેન્ટર 24x7 નજર રાખે છે.
Zero surge pricing surprises. What you see during booking is exact fare you pay—inclusive of fuel, toll, and taxes.|अचानक किराया बढ़ने की चिंता नहीं। बुकिंग के समय जो किराया दिखता है वही देना है, जिसमें ईंधन, टोल और टैक्स शामिल हैं।|અચાનક ભાડું વધવાની ચિંતા નહીં. બુકિંગ વખતે જે ભાડું દેખાય તે જ ચૂકવવાનું, જેમાં ઇંધણ, ટોલ અને ટેક્સ સામેલ છે.
Every ride is actively monitored by a personal ride coordinator to handle unexpected delays, rerouting, or flight changes.|हर राइड पर एक पर्सनल राइड कोऑर्डिनेटर नज़र रखता है, ताकि देरी, रास्ता बदलने या फ़्लाइट में बदलाव को संभाला जा सके।|દરેક રાઇડ પર એક પર્સનલ રાઇડ કોઓર્ડિનેટર નજર રાખે છે, જેથી વિલંબ, રસ્તો બદલવો કે ફ્લાઇટમાં ફેરફારને સંભાળી શકાય.
Professional Fleet|पेशेवर बेड़ा|વ્યાવસાયિક કાફલો
Strict driver background verification, police verification, and quarterly vehicle maintenance checks guarantee a smooth journey.|ड्राइवर की पृष्ठभूमि की सख्त जाँच, पुलिस सत्यापन और हर तीन महीने में वाहन की जाँच से सफर आरामदायक रहता है।|ડ્રાઇવરની પૃષ્ઠભૂમિની કડક તપાસ, પોલીસ વેરિફિકેશન અને દર ત્રણ મહિને વાહનની તપાસથી સફર આરામદાયક રહે છે.
Ferrido Offerings|Ferrido की सेवाएँ|Ferrido ની સેવાઓ
Comprehensive Mobility Services|हर तरह के सफर की सेवाएँ|દરેક પ્રકારની મુસાફરીની સેવાઓ
Whether for daily city commute, airport runs, or outstation family road trips, we have the ideal vehicle and service for you.|रोज़ का शहर का सफर हो, एयरपोर्ट जाना हो या परिवार के साथ बाहर घूमने जाना हो, हमारे पास आपके लिए सही वाहन और सेवा है।|રોજની શહેરની મુસાફરી હોય, એરપોર્ટ જવું હોય કે પરિવાર સાથે બહારગામ ફરવા જવું હોય, અમારી પાસે તમારા માટે યોગ્ય વાહન અને સેવા છે.
Book This Service|यह सेवा बुक करें|આ સેવા બુક કરો
Short Distance & Metered|कम दूरी और मीटर से|ટૂંકું અંતર અને મીટરથી
The quickest way across town for short hops — metered auto rickshaws with verified drivers and no haggling over fare.|शहर में छोटी दूरी के लिए सबसे तेज़ तरीका: मीटर वाले ऑटो रिक्शा, सत्यापित ड्राइवर और किराये पर कोई मोलभाव नहीं।|શહેરમાં ટૂંકા અંતર માટે સૌથી ઝડપી રસ્તો: મીટરવાળી ઓટો રિક્ષા, ચકાસાયેલા ડ્રાઇવર અને ભાડા માટે કોઈ ભાવતાલ નહીં.
Lowest fare per km|सबसे कम प्रति किमी किराया|સૌથી ઓછું પ્રતિ કિમી ભાડું
Ideal for 1-5 km trips|1-5 किमी के सफर के लिए बढ़िया|1-5 કિમીની મુસાફરી માટે ઉત્તમ
Beats peak-hour traffic|भीड़ के समय भी तेज़|ભીડના સમયે પણ ઝડપી
3 passenger seating|3 यात्रियों की सीट|3 મુસાફરોની બેઠક
One-Way & Round Trips|एक तरफ़ा और आना-जाना|વન-વે અને રાઉન્ડ ટ્રિપ
Comfortable long-distance travel between cities. Pay only for one-way drop or book a round trip for weekend getaways.|शहरों के बीच आरामदायक लंबा सफर। सिर्फ़ एक तरफ़ का किराया दें या वीकेंड के लिए आने-जाने की राइड बुक करें।|શહેરો વચ્ચે આરામદાયક લાંબી મુસાફરી. ફક્ત એક તરફનું ભાડું ચૂકવો અથવા વીકએન્ડ માટે રાઉન્ડ ટ્રિપ બુક કરો.
Experienced highway drivers|हाईवे के अनुभवी ड्राइवर|હાઇવેના અનુભવી ડ્રાઇવર
No hidden driver allowance fees|ड्राइवर भत्ते का कोई छिपा शुल्क नहीं|ડ્રાઇવર ભથ્થાનો કોઈ છુપો ચાર્જ નહીં
Night charge free|रात का कोई अतिरिक्त शुल्क नहीं|રાત્રિનો કોઈ વધારાનો ચાર્જ નહીં
All India Tourist Permit|ऑल इंडिया टूरिस्ट परमिट|ઓલ ઇન્ડિયા ટૂરિસ્ટ પરમિટ
Ferrido Business|Ferrido बिज़नेस|Ferrido બિઝનેસ
Enterprise Mobility & Corporate Cab Solutions|कंपनियों के लिए कैब सेवा|કંપનીઓ માટે કેબ સેવા
Streamline business travel, airport transfers, and employee commuting with India’s most dependable corporate cab network.|भारत के सबसे भरोसेमंद कॉर्पोरेट कैब नेटवर्क से बिज़नेस यात्रा, एयरपोर्ट ट्रांसफर और कर्मचारियों का आना-जाना आसान बनाएँ।|ભારતના સૌથી ભરોસાપાત્ર કોર્પોરેટ કેબ નેટવર્કથી બિઝનેસ મુસાફરી, એરપોર્ટ ટ્રાન્સફર અને કર્મચારીઓની અવરજવર સરળ બનાવો.
Why 200+ Enterprises Choose Ferrido|200+ कंपनियाँ Ferrido क्यों चुनती हैं|200+ કંપનીઓ Ferrido કેમ પસંદ કરે છે
Managing corporate travel expenses and ensuring employee safety can be challenging. Ferrido simplifies B2B travel with automated booking tools, zero surge pricing, and customized billing contracts.|कंपनी के यात्रा खर्च संभालना और कर्मचारियों की सुरक्षा पक्की करना मुश्किल हो सकता है। Ferrido ऑटोमैटिक बुकिंग, बिना सर्ज किराये और आपकी ज़रूरत के बिलिंग कॉन्ट्रैक्ट से इसे आसान बनाता है।|કંપનીના મુસાફરી ખર્ચ સંભાળવા અને કર્મચારીઓની સલામતી સુનિશ્ચિત કરવી મુશ્કેલ હોઈ શકે છે. Ferrido ઓટોમેટિક બુકિંગ, સર્જ વગરના ભાડા અને તમારી જરૂરિયાત મુજબના બિલિંગ કોન્ટ્રાક્ટથી આ સરળ બનાવે છે.
GST Compliant Central Invoicing|GST के अनुसार एक ही बिल|GST મુજબ એક જ બિલ
Consolidated monthly bills with detailed trip breakdowns, route logs, and automated GST claim reports.|हर ट्रिप की जानकारी, रूट रिकॉर्ड और ऑटोमैटिक GST क्लेम रिपोर्ट के साथ महीने का एक बिल।|દરેક ટ્રિપની વિગત, રૂટ રેકોર્ડ અને ઓટોમેટિક GST ક્લેમ રિપોર્ટ સાથે મહિનાનું એક બિલ.
Dedicated Account Manager|समर्पित अकाउंट मैनेजर|સમર્પિત એકાઉન્ટ મેનેજર
Single point of contact for priority bookings, custom routing, and emergency fleet dispatch 24x7.|प्राथमिकता वाली बुकिंग, खास रूट और इमरजेंसी में वाहन भेजने के लिए 24x7 एक ही संपर्क।|પ્રાથમિકતાવાળા બુકિંગ, ખાસ રૂટ અને ઇમરજન્સીમાં વાહન મોકલવા માટે 24x7 એક જ સંપર્ક.
Zero Cancellation Guarantee|कैंसिल न होने की गारंटी|કેન્સલ ન થવાની ગેરંટી
Guaranteed cab arrival for your VIP guests, executives, and flight connections with SLA backup cabs.|आपके VIP मेहमानों, अधिकारियों और फ़्लाइट के लिए कैब पहुँचने की गारंटी, बैकअप कैब के साथ।|તમારા VIP મહેમાનો, અધિકારીઓ અને ફ્લાઇટ માટે કેબ પહોંચવાની ગેરંટી, બેકઅપ કેબ સાથે.
Employee Commute Management|कर्मचारियों के आने-जाने का प्रबंधन|કર્મચારીઓની અવરજવરનું સંચાલન
Roster-based cab automation for night shift employees with live GPS tracking and female safety protocols.|रात की शिफ्ट के कर्मचारियों के लिए रोस्टर के अनुसार कैब, लाइव GPS ट्रैकिंग और महिला सुरक्षा नियमों के साथ।|રાતની શિફ્ટના કર્મચારીઓ માટે રોસ્ટર મુજબ કેબ, લાઇવ GPS ટ્રેકિંગ અને મહિલા સલામતીના નિયમો સાથે.
Request a Corporate Demo|कॉर्पोरेट डेमो माँगें|કોર્પોરેટ ડેમો માટે વિનંતી કરો
Get custom pricing rates for your company in 2 hours.|2 घंटे में अपनी कंपनी के लिए खास दरें पाएँ।|2 કલાકમાં તમારી કંપની માટે ખાસ દરો મેળવો.
Company / Enterprise Name|कंपनी का नाम|કંપનીનું નામ
Contact Person Name|संपर्क व्यक्ति का नाम|સંપર્ક વ્યક્તિનું નામ
Work Email Address|ऑफिस का ईमेल|ઓફિસનો ઈમેલ
Phone Number|फ़ोन नंबर|ફોન નંબર
Estimated Monthly Rides|महीने की अनुमानित राइड|મહિનાની અંદાજિત રાઇડ
Submit Corporate Inquiry|कॉर्पोरेट पूछताछ भेजें|કોર્પોરેટ પૂછપરછ મોકલો
e.g. Infosys / TCS / Accenture|जैसे Infosys / TCS / Accenture|દા.ત. Infosys / TCS / Accenture
e.g. Rahul Sharma|जैसे राहुल शर्मा|દા.ત. રાહુલ શર્મા
Attach Cabs & Earn|कैब जोड़ें और कमाएँ|કેબ જોડો અને કમાઓ
Partner With Ferrido Fleet Network|Ferrido फ्लीट नेटवर्क के पार्टनर बनें|Ferrido ફ્લીટ નેટવર્કના પાર્ટનર બનો
Attach your commercial vehicle to India's fastest growing premium cab platform and earn up to ₹90,000/month per vehicle.|अपना कमर्शियल वाहन भारत के सबसे तेज़ी से बढ़ते प्रीमियम कैब प्लेटफ़ॉर्म से जोड़ें और हर वाहन से ₹90,000/महीना तक कमाएँ।|તમારું કોમર્શિયલ વાહન ભારતના સૌથી ઝડપથી વધતા પ્રીમિયમ કેબ પ્લેટફોર્મ સાથે જોડો અને દરેક વાહનથી ₹90,000/મહિના સુધી કમાઓ.
Why Fleet Owners Trust Ferrido|फ्लीट मालिक Ferrido पर भरोसा क्यों करते हैं|ફ્લીટ માલિકો Ferrido પર વિશ્વાસ કેમ કરે છે
Weekly Direct Payouts|हर हफ्ते सीधा भुगतान|દર અઠવાડિયે સીધું પેમેન્ટ
Transparent weekly payments straight to your bank account with zero hidden deductions.|बिना किसी छिपी कटौती के हर हफ्ते सीधे आपके बैंक खाते में पारदर्शी भुगतान।|કોઈ છુપી કપાત વગર દર અઠવાડિયે સીધું તમારા બેંક ખાતામાં પારદર્શક પેમેન્ટ.
High Return Trips|ज़्यादा वापसी ट्रिप|વધુ રિટર્ન ટ્રિપ
Guaranteed outstation and airport rides minimize empty dry runs on highway routes.|आउटस्टेशन और एयरपोर्ट राइड की गारंटी से हाईवे पर खाली चलना कम होता है।|આઉટસ્ટેશન અને એરપોર્ટ રાઇડની ગેરંટીથી હાઇવે પર ખાલી ફેરા ઘટે છે.
Low Commission Rates|कम कमीशन|ઓછું કમિશન
Keep more of your hard-earned fare with our industry-best low commission structure.|हमारे सबसे कम कमीशन के साथ अपनी मेहनत की कमाई का ज़्यादा हिस्सा अपने पास रखें।|અમારા સૌથી ઓછા કમિશન સાથે તમારી મહેનતની કમાણીનો વધુ ભાગ તમારી પાસે રાખો.
24x7 Fleet Support|24x7 फ्लीट सहायता|24x7 ફ્લીટ સહાય
Dedicated fleet manager helpline for trip dispatch, fastag support, and emergency help.|ट्रिप, FASTag और इमरजेंसी मदद के लिए समर्पित फ्लीट मैनेजर हेल्पलाइन।|ટ્રિપ, FASTag અને ઇમરજન્સી મદદ માટે સમર્પિત ફ્લીટ મેનેજર હેલ્પલાઇન.
Est. Monthly Earnings Calculator|महीने की अनुमानित कमाई|મહિનાની અંદાજિત કમાણી
Sedan (Dzire / Etios)|सेडान (Dzire / Etios)|સેડાન (Dzire / Etios)
Premium SUV (Innova Crysta)|प्रीमियम SUV (Innova Crysta)|પ્રીમિયમ SUV (Innova Crysta)
Luxury (Toyota Fortuner)|लग्ज़री (Toyota Fortuner)|લક્ઝરી (Toyota Fortuner)
Attach Your Cab Today|आज ही अपनी कैब जोड़ें|આજે જ તમારી કેબ જોડો
Fill the form below to receive callback within 30 minutes.|नीचे फ़ॉर्म भरें और 30 मिनट के अंदर कॉल पाएँ।|નીચેનું ફોર્મ ભરો અને 30 મિનિટમાં કૉલ મેળવો.
Vehicle Owner Name|वाहन मालिक का नाम|વાહન માલિકનું નામ
Mobile Number (WhatsApp Enabled)|मोबाइल नंबर (WhatsApp वाला)|મોબાઇલ નંબર (WhatsApp વાળો)
Operating City|काम करने का शहर|કામ કરવાનું શહેર
Vehicle Category|वाहन की श्रेणी|વાહનની શ્રેણી
Submit Attachment Form|फ़ॉर्म जमा करें|ફોર્મ જમા કરો
Enter your full name|अपना पूरा नाम लिखें|તમારું પૂરું નામ લખો
Join Ferrido Captains|Ferrido कैप्टन बनें|Ferrido કેપ્ટન બનો
Drive With Dignity, Security & Higher Income|सम्मान, सुरक्षा और ज़्यादा कमाई के साथ ड्राइव करें|સન્માન, સલામતી અને વધુ કમાણી સાથે ડ્રાઇવ કરો
Become a Ferrido Driver Partner. Enjoy daily/weekly settlements, zero arbitrary account blocks, and dedicated support for captains.|Ferrido ड्राइवर पार्टनर बनें। रोज़ या हर हफ्ते भुगतान, बिना वजह अकाउंट ब्लॉक नहीं, और कैप्टन के लिए खास सहायता।|Ferrido ડ્રાઇવર પાર્ટનર બનો. રોજ કે દર અઠવાડિયે પેમેન્ટ, કારણ વગર એકાઉન્ટ બ્લોક નહીં, અને કેપ્ટન માટે ખાસ સહાય.
Captain Benefits at Ferrido|Ferrido में कैप्टन के फायदे|Ferrido માં કેપ્ટનના ફાયદા
Flexible Shift Timings|अपनी मर्ज़ी का समय|તમારી મરજીનો સમય
Choose your own operating hours. Drive outstation long trips or local airport runs whenever you wish.|काम का समय खुद चुनें। जब चाहें आउटस्टेशन की लंबी ट्रिप करें या लोकल एयरपोर्ट राइड।|કામનો સમય જાતે પસંદ કરો. જ્યારે ઇચ્છો ત્યારે આઉટસ્ટેશનની લાંબી ટ્રિપ કરો કે લોકલ એરપોર્ટ રાઇડ.
₹5 Lakh Insurance Cover|₹5 लाख का बीमा|₹5 લાખનો વીમો
Free accidental insurance and medical assistance for every active Ferrido driver partner.|हर सक्रिय Ferrido ड्राइवर पार्टनर के लिए मुफ्त दुर्घटना बीमा और इलाज में मदद।|દરેક સક્રિય Ferrido ડ્રાઇવર પાર્ટનર માટે મફત અકસ્માત વીમો અને સારવારમાં મદદ.
Zero Dry-Run Guarantee|खाली न चलने की गारंटी|ખાલી ફેરા નહીં, ગેરંટી
Outstation trips are optimized with return bookings to save fuel and maximize profit per trip.|आउटस्टेशन ट्रिप में वापसी की बुकिंग भी मिलती है, जिससे ईंधन बचता है और हर ट्रिप पर मुनाफा बढ़ता है।|આઉટસ્ટેશન ટ્રિપમાં રિટર્ન બુકિંગ પણ મળે છે, જેથી ઇંધણ બચે છે અને દરેક ટ્રિપ પર નફો વધે છે.
Documents Required for Verification|सत्यापन के लिए ज़रूरी दस्तावेज़|ચકાસણી માટે જરૂરી દસ્તાવેજો
Commercial Driving License (Yellow Badge / DL)|कमर्शियल ड्राइविंग लाइसेंस (येलो बैज / DL)|કોમર્શિયલ ડ્રાઇવિંગ લાઇસન્સ (યલો બેજ / DL)
Aadhaar Card & PAN Card|आधार कार्ड और पैन कार्ड|આધાર કાર્ડ અને પાન કાર્ડ
Current Police Verification Certificate|वर्तमान पुलिस सत्यापन प्रमाणपत्र|વર્તમાન પોલીસ વેરિફિકેશન પ્રમાણપત્ર
Vehicle RC Book & Active Fitness Certificate|वाहन की RC बुक और वैध फिटनेस प्रमाणपत्र|વાહનની RC બુક અને માન્ય ફિટનેસ પ્રમાણપત્ર
Commercial Vehicle Insurance & All-India Permit|कमर्शियल वाहन बीमा और ऑल इंडिया परमिट|કોમર્શિયલ વાહન વીમો અને ઓલ ઇન્ડિયા પરમિટ
Driver Onboarding Form|ड्राइवर रजिस्ट्रेशन फ़ॉर्म|ડ્રાઇવર રજિસ્ટ્રેશન ફોર્મ
Start driving with Ferrido within 24 hours.|24 घंटे के अंदर Ferrido के साथ ड्राइविंग शुरू करें।|24 કલાકમાં Ferrido સાથે ડ્રાઇવિંગ શરૂ કરો.
Full Driver Name|ड्राइवर का पूरा नाम|ડ્રાઇવરનું પૂરું નામ
Mobile Number|मोबाइल नंबर|મોબાઇલ નંબર
Current Operating City|अभी काम करने का शहर|હાલ કામ કરવાનું શહેર
Driving Experience|ड्राइविंग का अनुभव|ડ્રાઇવિંગનો અનુભવ
Register as Driver Captain|ड्राइवर कैप्टन के रूप में रजिस्टर करें|ડ્રાઇવર કેપ્ટન તરીકે રજિસ્ટર કરો
Enter full name as per DL|DL के अनुसार पूरा नाम लिखें|DL મુજબ પૂરું નામ લખો
Reach Riders Where Their Attention Already Is|यात्रियों तक वहाँ पहुँचें जहाँ उनका ध्यान है|મુસાફરો સુધી ત્યાં પહોંચો જ્યાં તેમનું ધ્યાન છે
Every Ferrido trip is a captive screen moment. Put your brand in front of riders and driver-partners across our app, website and driver network in Bengaluru, Mangaluru and Hubballi.|हर Ferrido ट्रिप में यात्री की नज़र स्क्रीन पर होती है। बेंगलुरु, मंगलुरु और हुब्बल्ली में हमारे ऐप, वेबसाइट और ड्राइवर नेटवर्क पर अपना ब्रांड दिखाएँ।|દરેક Ferrido ટ્રિપમાં મુસાફરની નજર સ્ક્રીન પર હોય છે. બેંગલુરુ, મેંગલુરુ અને હુબલ્લીમાં અમારી એપ, વેબસાઇટ અને ડ્રાઇવર નેટવર્ક પર તમારી બ્રાન્ડ બતાવો.
A captive, high-intent audience|ध्यान से देखने वाले ग्राहक|ધ્યાનથી જોનારા ગ્રાહકો
Riders spend 15–45 minutes with the app open per trip — attention no billboard can match.|यात्री हर ट्रिप में 15–45 मिनट ऐप खुला रखते हैं। इतना ध्यान किसी होर्डिंग को नहीं मिलता।|મુસાફરો દરેક ટ્રિપમાં 15–45 મિનિટ એપ ખુલ્લી રાખે છે. આટલું ધ્યાન કોઈ હોર્ડિંગને નથી મળતું.
Precise city & route targeting|सही शहर और रूट चुनें|ચોક્કસ શહેર અને રૂટ પસંદ કરો
Target by city (Bengaluru, Mangaluru, Hubballi), pickup zone, airport routes or ride type.|शहर (बेंगलुरु, मंगलुरु, हुब्बल्ली), पिकअप ज़ोन, एयरपोर्ट रूट या राइड के प्रकार से चुनें।|શહેર (બેંગલુરુ, મેંગલુરુ, હુબલ્લી), પિકઅપ ઝોન, એરપોર્ટ રૂટ કે રાઇડના પ્રકાર પ્રમાણે પસંદ કરો.
Measurable, reported campaigns|नतीजों की पूरी रिपोर्ट|પરિણામોનો પૂરો રિપોર્ટ
Impressions, taps, coupon redemptions and footfall attribution shared in a monthly report.|कितनों ने देखा, टैप किया, कूपन इस्तेमाल किया और दुकान पर आए, इसकी हर महीने रिपोर्ट।|કેટલાએ જોયું, ટેપ કર્યું, કૂપન વાપરી અને દુકાને આવ્યા, તેનો દર મહિને રિપોર્ટ.
Inventory|विज्ञापन की जगहें|જાહેરાતની જગ્યાઓ
Where Your Brand Can Appear|आपका ब्रांड कहाँ दिख सकता है|તમારી બ્રાન્ડ ક્યાં દેખાઈ શકે
Mobile App|मोबाइल ऐप|મોબાઇલ એપ
In-app placements across the rider journey — from app open to ride completion.|ऐप खोलने से राइड पूरी होने तक, पूरे सफर में विज्ञापन।|એપ ખોલવાથી રાઇડ પૂરી થવા સુધી, આખી સફરમાં જાહેરાત.
Splash / app-open ad|ऐप खुलते ही विज्ञापन|એપ ખૂલતાં જ જાહેરાત
In-feed native card|फ़ीड में विज्ञापन कार्ड|ફીડમાં જાહેરાત કાર્ડ
Ride-summary banner|राइड समरी बैनर|રાઇડ સમરી બેનર
Website|वेबसाइट|વેબસાઇટ
Placements on ferrido.buytogetherindia.com pages, seen by riders comparing fares and booking online.|ferrido.buytogetherindia.com के पेज पर विज्ञापन, जो किराया देखने और ऑनलाइन बुक करने वाले यात्री देखते हैं।|ferrido.buytogetherindia.com ના પેજ પર જાહેરાત, જે ભાડું જોતા અને ઓનલાઇન બુક કરતા મુસાફરો જુએ છે.
Leaderboard banner|ऊपर का बड़ा बैनर|ઉપરનું મોટું બેનર
Sidebar tile|साइडबार टाइल|સાઇડબાર ટાઇલ
Sponsored service block|स्पॉन्सर्ड सेवा ब्लॉक|સ્પોન્સર્ડ સેવા બ્લોક
Driver App|ड्राइवर ऐप|ડ્રાઇવર એપ
Reach our driver-partner network — ideal for fuel, tyres, insurance, EMI and F&B brands.|हमारे ड्राइवर पार्टनर तक पहुँचें। ईंधन, टायर, बीमा, EMI और खाने-पीने के ब्रांड के लिए बढ़िया।|અમારા ડ્રાઇવર પાર્ટનર સુધી પહોંચો. ઇંધણ, ટાયર, વીમો, EMI અને ખાણી-પીણીની બ્રાન્ડ માટે ઉત્તમ.
Driver home banner|ड्राइवर होम बैनर|ડ્રાઇવર હોમ બેનર
Duty start/end card|ड्यूटी शुरू/खत्म कार्ड|ડ્યુટી શરૂ/પૂરી કાર્ડ
Partner offer wall|पार्टनर ऑफर पेज|પાર્ટનર ઓફર પેજ
Home Screen Banners|होम स्क्रीन बैनर|હોમ સ્ક્રીન બેનર
The highest-visibility slot on the app — every rider sees it before booking.|ऐप की सबसे ज़्यादा दिखने वाली जगह, जिसे हर यात्री बुकिंग से पहले देखता है।|એપની સૌથી વધુ દેખાતી જગ્યા, જે દરેક મુસાફર બુકિંગ પહેલાં જુએ છે.
Hero carousel slide|मुख्य स्लाइड|મુખ્ય સ્લાઇડ
Static top banner|ऊपर का स्थिर बैनर|ઉપરનું સ્થિર બેનર
City-targeted banner|शहर के अनुसार बैनर|શહેર પ્રમાણે બેનર
Booking Confirmation Screen|बुकिंग कन्फर्मेशन स्क्रीन|બુકિંગ કન્ફર્મેશન સ્ક્રીન
Shown at peak attention, right after a booking is confirmed and while the rider waits.|बुकिंग कन्फर्म होते ही और यात्री के इंतज़ार के समय दिखता है, जब ध्यान सबसे ज़्यादा होता है।|બુકિંગ કન્ફર્મ થતાં જ અને મુસાફર રાહ જોતો હોય ત્યારે દેખાય છે, જ્યારે ધ્યાન સૌથી વધુ હોય.
Confirmation card ad|कन्फर्मेशन कार्ड विज्ञापन|કન્ફર્મેશન કાર્ડ જાહેરાત
While you wait tile|इंतज़ार के समय की टाइल|રાહ જોતી વખતની ટાઇલ
Nearby-brand suggestion|पास के ब्रांड का सुझाव|નજીકની બ્રાન્ડનું સૂચન
Offers & Promotions|ऑफर और प्रमोशन|ઓફર અને પ્રમોશન
Co-branded coupons and cashback that ride along with a Ferrido trip.|Ferrido ट्रिप के साथ आपके ब्रांड के कूपन और कैशबैक।|Ferrido ટ્રિપ સાથે તમારી બ્રાન્ડની કૂપન અને કેશબેક.
Coupon in offers tab|ऑफर टैब में कूपन|ઓફર ટેબમાં કૂપન
Co-branded promo code|साझा प्रोमो कोड|સંયુક્ત પ્રોમો કોડ
Ride-and-win campaign|राइड करो और जीतो कैंपेन|રાઇડ કરો અને જીતો કેમ્પેઇન
Push Notifications|पुश नोटिफिकेशन|પુશ નોટિફિકેશન
Opt-in, frequency-capped pushes segmented by city, ride type and rider behaviour.|शहर, राइड के प्रकार और यात्री की पसंद के अनुसार, सीमित संख्या में नोटिफिकेशन।|શહેર, રાઇડના પ્રકાર અને મુસાફરની પસંદ પ્રમાણે, મર્યાદિત સંખ્યામાં નોટિફિકેશન.
Sponsored push|स्पॉन्सर्ड नोटिफिकेशन|સ્પોન્સર્ડ નોટિફિકેશન
Geo-fenced alert|इलाके के अनुसार अलर्ट|વિસ્તાર પ્રમાણે એલર્ટ
Weekend campaign blast|वीकेंड कैंपेन|વીકએન્ડ કેમ્પેઇન
Who Advertises With Us|हमारे साथ कौन विज्ञापन करता है|અમારી સાથે કોણ જાહેરાત કરે છે
Built for Local & Regional Brands|स्थानीय और क्षेत्रीय ब्रांड के लिए|સ્થાનિક અને પ્રાદેશિક બ્રાન્ડ માટે
Hotels & Resorts|होटल और रिसॉर्ट|હોટેલ અને રિસોર્ટ
Malls & Retail|मॉल और दुकानें|મોલ અને દુકાનો
Restaurants & Cafés|रेस्टोरेंट और कैफ़े|રેસ્ટોરન્ટ અને કાફે
Builders & Real Estate|बिल्डर और रियल एस्टेट|બિલ્ડર અને રિયલ એસ્ટેટ
Hospitals & Clinics|अस्पताल और क्लिनिक|હોસ્પિટલ અને ક્લિનિક
Education & Coaching|शिक्षा और कोचिंग|શિક્ષણ અને કોચિંગ
Request a Media Kit|मीडिया किट माँगें|મીડિયા કિટ માટે વિનંતી કરો
Tell us your business and target city — we'll send placement options, available slots and pricing within one working day.|अपना व्यवसाय और शहर बताएँ। हम एक कार्य दिवस में विज्ञापन के विकल्प, उपलब्ध जगहें और कीमत भेज देंगे।|તમારો વ્યવસાય અને શહેર જણાવો. અમે એક કાર્ય દિવસમાં જાહેરાતના વિકલ્પો, ઉપલબ્ધ જગ્યાઓ અને કિંમત મોકલીશું.
Advertising Enquiry|विज्ञापन पूछताछ|જાહેરાત પૂછપરછ
Business / Brand Name|व्यवसाय / ब्रांड का नाम|વ્યવસાય / બ્રાન્ડનું નામ
Contact Person|संपर्क व्यक्ति|સંપર્ક વ્યક્તિ
Work Email|ऑफिस का ईमेल|ઓફિસનો ઈમેલ
Interested Placement|विज्ञापन की पसंदीदा जगह|જાહેરાતની પસંદગીની જગ્યા
Full Package / Not sure yet|पूरा पैकेज / अभी तय नहीं|પૂરું પેકેજ / હજી નક્કી નથી
Campaign Brief|कैंपेन की जानकारी|કેમ્પેઇનની વિગત
Send Enquiry|पूछताछ भेजें|પૂછપરછ મોકલો
e.g. Grand Majestic Mall|जैसे Grand Majestic Mall|દા.ત. Grand Majestic Mall
Full name|पूरा नाम|પૂરું નામ
Target city, campaign duration, budget range...|शहर, कैंपेन की अवधि, बजट...|શહેર, કેમ્પેઇનનો સમયગાળો, બજેટ...
24x7 Customer Helpdesk|24x7 ग्राहक हेल्पडेस्क|24x7 ગ્રાહક હેલ્પડેસ્ક
We Are Here To Assist You|हम आपकी मदद के लिए यहाँ हैं|અમે તમારી મદદ માટે અહીં છીએ
Have questions about ride bookings, corporate accounts, or fleet attachment? Connect with our dedicated support team anytime.|राइड बुकिंग, कॉर्पोरेट अकाउंट या वाहन जोड़ने के बारे में सवाल हैं? हमारी सहायता टीम से कभी भी संपर्क करें।|રાઇડ બુકિંગ, કોર્પોરેટ એકાઉન્ટ કે વાહન જોડવા વિશે પ્રશ્નો છે? અમારી સહાય ટીમનો ગમે ત્યારે સંપર્ક કરો.
Calls and WhatsApp on the same number|कॉल और WhatsApp एक ही नंबर पर|કૉલ અને WhatsApp એક જ નંબર પર
WhatsApp Support|WhatsApp सहायता|WhatsApp સહાય
Chat, share live location & get fare|चैट करें, लाइव लोकेशन भेजें और किराया जानें|ચેટ કરો, લાઇવ લોકેશન મોકલો અને ભાડું જાણો
Official Email|आधिकारिक ईमेल|સત્તાવાર ઈમેલ
Response within 15 mins|15 मिनट में जवाब|15 મિનિટમાં જવાબ
Open in Google Maps|Google Maps में खोलें|Google Maps માં ખોલો
Our Office|हमारा कार्यालय|અમારી ઓફિસ
Send Us a Message|हमें संदेश भेजें|અમને સંદેશ મોકલો
Fill out the form below and our team will get back to you immediately.|नीचे फ़ॉर्म भरें, हमारी टीम तुरंत आपसे संपर्क करेगी।|નીચેનું ફોર્મ ભરો, અમારી ટીમ તરત તમારો સંપર્ક કરશે.
Your Name|आपका नाम|તમારું નામ
Email Address|ईमेल पता|ઈમેલ સરનામું
Subject|विषय|વિષય
Message|संदेश|સંદેશ
Send Message|संदेश भेजें|સંદેશ મોકલો
Frequently Asked Questions|अक्सर पूछे जाने वाले सवाल|વારંવાર પૂછાતા પ્રશ્નો
Does Ferrido apply surge pricing?|क्या Ferrido में किराया अचानक बढ़ता है?|શું Ferrido માં ભાડું અચાનક વધે છે?
No. The fare shown at booking is the fare you pay, inclusive of fuel, toll and taxes.|नहीं। बुकिंग के समय दिखाया गया किराया ही देना होता है, जिसमें ईंधन, टोल और टैक्स शामिल हैं।|ના. બુકિંગ વખતે બતાવેલું ભાડું જ ચૂકવવાનું હોય છે, જેમાં ઇંધણ, ટોલ અને ટેક્સ સામેલ છે.
What is the cancellation policy?|कैंसिलेशन की नीति क्या है?|કેન્સલેશનની નીતિ શું છે?
Cancellations made within the free window carry no charge. After that, the applicable cancellation fee is shown before you confirm.|मुफ्त समय के अंदर कैंसिल करने पर कोई शुल्क नहीं। उसके बाद जो शुल्क लगेगा वह कन्फर्म करने से पहले दिखाया जाता है।|મફત સમયમાં કેન્સલ કરવા પર કોઈ ચાર્જ નહીં. તે પછી જે ચાર્જ લાગે તે કન્ફર્મ કરતાં પહેલાં બતાવવામાં આવે છે.
How do airport pickups work?|एयरपोर्ट पिकअप कैसे होता है?|એરપોર્ટ પિકઅપ કેવી રીતે થાય છે?
Your driver tracks the flight and waits in the designated pickup area. Free waiting time applies from the time of landing.|ड्राइवर आपकी फ़्लाइट पर नज़र रखता है और तय पिकअप जगह पर इंतज़ार करता है। मुफ्त इंतज़ार का समय लैंडिंग से शुरू होता है।|ડ્રાઇવર તમારી ફ્લાઇટ પર નજર રાખે છે અને નક્કી કરેલી પિકઅપ જગ્યાએ રાહ જુએ છે. મફત રાહ જોવાનો સમય લેન્ડિંગથી શરૂ થાય છે.
Which payment methods are accepted?|भुगतान कैसे कर सकते हैं?|પેમેન્ટ કેવી રીતે કરી શકાય?
Cash to driver, Google Pay, PhonePe, Paytm, credit and debit cards, and net banking.|ड्राइवर को नकद, Google Pay, PhonePe, Paytm, क्रेडिट और डेबिट कार्ड, और नेट बैंकिंग।|ડ્રાઇવરને રોકડ, Google Pay, PhonePe, Paytm, ક્રેડિટ અને ડેબિટ કાર્ડ, અને નેટ બેંકિંગ.
How are drivers verified?|ड्राइवरों की जाँच कैसे होती है?|ડ્રાઇવરોની ચકાસણી કેવી રીતે થાય છે?
Every driver passes document checks and police verification before their first ride, and is rated by riders thereafter.|पहली राइड से पहले हर ड्राइवर के दस्तावेज़ और पुलिस जाँच होती है, और उसके बाद यात्री उन्हें रेटिंग देते हैं।|પહેલી રાઇડ પહેલાં દરેક ડ્રાઇવરના દસ્તાવેજ અને પોલીસ તપાસ થાય છે, અને તે પછી મુસાફરો તેમને રેટિંગ આપે છે.
e.g. Booking Assistance / Receipt Request|जैसे बुकिंग में मदद / रसीद चाहिए|દા.ત. બુકિંગમાં મદદ / રસીદ જોઈએ
Describe your query in detail...|अपना सवाल विस्तार से लिखें...|તમારો પ્રશ્ન વિગતવાર લખો...
Ferrido Dispatch|Ferrido बुकिंग|Ferrido બુકિંગ
Plan Your Ride|अपनी राइड प्लान करें|તમારી રાઇડ પ્લાન કરો
Passenger Details|यात्री की जानकारी|મુસાફરની વિગત
Booking Confirmed!|बुकिंग कन्फर्म!|બુકિંગ કન્ફર્મ!
Airport Transfer|एयरपोर्ट ट्रांसफर|એરપોર્ટ ટ્રાન્સફર
Pickup Location|पिकअप की जगह|પિકઅપની જગ્યા
Drop Location|ड्रॉप की जगह|ડ્રોપની જગ્યા
Date & Time|तारीख और समय|તારીખ અને સમય
Select Preferred Vehicle|पसंद का वाहन चुनें|પસંદનું વાહન પસંદ કરો
Maruti Suzuki Dzire (Sedan)|Maruti Suzuki Dzire (सेडान)|Maruti Suzuki Dzire (સેડાન)
Toyota Innova Crysta (Premium SUV)|Toyota Innova Crysta (प्रीमियम SUV)|Toyota Innova Crysta (પ્રીમિયમ SUV)
Toyota Fortuner (Luxury SUV)|Toyota Fortuner (लग्ज़री SUV)|Toyota Fortuner (લક્ઝરી SUV)
Premium SUV|प्रीमियम SUV|પ્રીમિયમ SUV
Luxury SUV|लग्ज़री SUV|લક્ઝરી SUV
ETA|पहुँचने में|પહોંચવામાં
Proceed to Passenger Info|आगे बढ़ें|આગળ વધો
Enter pickup address or landmark|पिकअप का पता या लैंडमार्क लिखें|પિકઅપનું સરનામું કે લેન્ડમાર્ક લખો
Enter drop location|ड्रॉप की जगह लिखें|ડ્રોપની જગ્યા લખો
Trip:|ट्रिप:|ટ્રિપ:
Selected Car:|चुना गया वाहन:|પસંદ કરેલું વાહન:
Est. Fare:|अनुमानित किराया:|અંદાજિત ભાડું:
₹780 (Fixed rate, no surge)|₹780 (तय किराया)|₹780 (નક્કી ભાડું)
Full Name|पूरा नाम|પૂરું નામ
Phone Number (for Driver WhatsApp / SMS)|फ़ोन नंबर (ड्राइवर के WhatsApp / SMS के लिए)|ફોન નંબર (ડ્રાઇવરના WhatsApp / SMS માટે)
Enter your name|अपना नाम लिखें|તમારું નામ લખો
Zero cancellation fee • Pay directly to driver or via UPI after trip|कोई कैंसिलेशन शुल्क नहीं • ट्रिप के बाद सीधे ड्राइवर को या UPI से भुगतान करें|કોઈ કેન્સલેશન ચાર્જ નહીં • ટ્રિપ પછી સીધું ડ્રાઇવરને અથવા UPI થી પેમેન્ટ કરો
Back|वापस|પાછા
Sending…|भेजा जा रहा है…|મોકલાઈ રહ્યું છે…
Confirm Cab Booking|कैब बुकिंग कन्फर्म करें|કેબ બુકિંગ કન્ફર્મ કરો
Cab Booked Successfully!|कैब बुक हो गई!|કેબ બુક થઈ ગઈ!
Thank you,|धन्यवाद,|આભાર,
. Your request reference is|। आपका रिक्वेस्ट नंबर है|. તમારો રિક્વેસ્ટ નંબર છે
📍 Our team will call you shortly to confirm the driver and fare.|📍 ड्राइवर और किराया कन्फर्म करने के लिए हमारी टीम जल्द ही आपको कॉल करेगी।|📍 ડ્રાઇવર અને ભાડું કન્ફર્મ કરવા અમારી ટીમ ટૂંક સમયમાં તમને કૉલ કરશે.
📞 Call us:|📞 कॉल करें:|📞 કૉલ કરો:
Done & Return to Homepage|हो गया, होम पर जाएँ|થઈ ગયું, હોમ પર જાઓ
Could not send your request. Please check your details and try again.|आपकी रिक्वेस्ट नहीं भेजी जा सकी। जानकारी जाँचकर फिर कोशिश करें।|તમારી રિક્વેસ્ટ મોકલી શકાઈ નહીં. વિગત તપાસીને ફરી પ્રયાસ કરો.
Could not send your details. Please check them and try again.|आपकी जानकारी नहीं भेजी जा सकी। जाँचकर फिर कोशिश करें।|તમારી વિગત મોકલી શકાઈ નહીં. તપાસીને ફરી પ્રયાસ કરો.
Enquiry Received|पूछताछ मिल गई|પૂછપરછ મળી ગઈ
Thanks,|धन्यवाद,|આભાર,
. Our ad sales team will contact|। हमारी विज्ञापन टीम इस नंबर पर संपर्क करेगी:|. અમારી જાહેરાત ટીમ આ નંબર પર સંપર્ક કરશે:
with the Ferrido media kit.|और Ferrido मीडिया किट भेजेगी।|અને Ferrido મીડિયા કિટ મોકલશે.
Registration Submitted!|रजिस्ट्रेशन जमा हो गया!|રજિસ્ટ્રેશન જમા થઈ ગયું!
Our Driver Onboarding Center will call|हमारा ड्राइवर सेंटर इस नंबर पर कॉल करेगा:|અમારું ડ્રાઇવર સેન્ટર આ નંબર પર કૉલ કરશે:
to schedule document verification.|ताकि दस्तावेज़ जाँच का समय तय हो सके।|જેથી દસ્તાવેજ ચકાસણીનો સમય નક્કી થઈ શકે.
Message Sent Successfully!|संदेश भेज दिया गया!|સંદેશ મોકલાઈ ગયો!
. We have your message and will reply to|। आपका संदेश मिल गया है, हम यहाँ जवाब देंगे:|. તમારો સંદેશ મળી ગયો છે, અમે અહીં જવાબ આપીશું:
Inquiry Submitted!|पूछताछ जमा हो गई!|પૂછપરછ જમા થઈ ગઈ!
Our Corporate Account Manager will contact|हमारे कॉर्पोरेट मैनेजर इनसे संपर्क करेंगे:|અમારા કોર્પોરેટ મેનેજર આમનો સંપર્ક કરશે:
Application Received!|आवेदन मिल गया!|અરજી મળી ગઈ!
Our Fleet Onboarding officer will call|हमारे फ्लीट अधिकारी इस नंबर पर कॉल करेंगे:|અમારા ફ્લીટ અધિકારી આ નંબર પર કૉલ કરશે:
to verify your vehicle documents.|ताकि आपके वाहन के दस्तावेज़ जाँचे जा सकें।|જેથી તમારા વાહનના દસ્તાવેજ ચકાસી શકાય.
`;

/// Phrases with a number or a brand in them.
const PATTERNS = [
  [/^(\d+) seats?$/i, '$1 सीट', '$1 સીટ'],
  [/^(\d+) passengers?$/i, '$1 यात्री', '$1 મુસાફર'],
  [/^(\d+) mins?$/i, '$1 मिनट', '$1 મિનિટ'],
  [/^([\d,]+\+?) trips$/i, '$1 ट्रिप', '$1 ટ્રિપ'],
  [/^(\d+) years experience$/i, '$1 साल का अनुभव', '$1 વર્ષનો અનુભવ'],
  [/^([\d+ -]+) years$/i, '$1 साल', '$1 વર્ષ'],
  [/^([\d+ -]+) rides \/ month$/i, '$1 राइड / महीना', '$1 રાઇડ / મહિનો'],
  [/^(₹[\d,]+ - ₹[\d,]+) \/ mo$/i, '$1 / महीना', '$1 / મહિનો'],
  [/^(₹[\d.,]+)\/km$/i, '$1/किमी', '$1/કિમી'],
  [/^(\S+)['’]s Bike$/i, '$1 बाइक', '$1 બાઇક'],
];

const COLUMN = { hi: 1, gu: 2 };

const normalise = (text) => text.replace(/\s+/g, ' ').trim().toLowerCase();

const tables = {};

const tableFor = (lang) => {
  if (!tables[lang]) {
    const table = new Map();
    ROWS.trim().split('\n').forEach((row) => {
      const cells = row.split('|');
      table.set(normalise(cells[0]), cells[COLUMN[lang]]);
    });
    tables[lang] = table;
  }
  return tables[lang];
};

/// Returns the translation, or the text unchanged when there is none.
export default function translate(text, lang) {
  if (!COLUMN[lang] || !/[A-Za-z]/.test(text)) return text;

  const phrase = text.replace(/\s+/g, ' ').trim();
  let out = tableFor(lang).get(phrase.toLowerCase());

  if (out === undefined) {
    const pattern = PATTERNS.find(([test]) => test.test(phrase));
    if (!pattern) return text;
    out = phrase.replace(pattern[0], pattern[COLUMN[lang]]);
  }

  // Spaces around a text node separate it from the element next to it.
  return `${/^\s/.test(text) ? ' ' : ''}${out}${/\s$/.test(text) ? ' ' : ''}`;
}
