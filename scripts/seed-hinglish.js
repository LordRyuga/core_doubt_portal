const fs = require('fs');
const path = require('path');
const Database = require('better-sqlite3');
const { createClient } = require('@supabase/supabase-js');

function cleanEnv(val) {
  if (!val) return '';
  return val.replace(/^\uFEFF/, '').trim();
}

function loadEnvLocal() {
  const envPath = path.join(process.cwd(), '.env.local');
  if (!fs.existsSync(envPath)) return {};

  const raw = fs.readFileSync(envPath, 'utf8');
  const env = {};
  for (const line of raw.split(/\r?\n/)) {
    const trimmed = line.trim();
    if (!trimmed || trimmed.startsWith('#')) continue;
    const eqIndex = trimmed.indexOf('=');
    if (eqIndex === -1) continue;
    const key = cleanEnv(trimmed.slice(0, eqIndex));
    const value = cleanEnv(trimmed.slice(eqIndex + 1));
    if (key) env[key] = value;
  }
  return env;
}

const hinglishEntries = [
  // A. School Subjects (13 entries)
  {
    id: 'dbt-201',
    reference_code: 'EMP-2147',
    category_id: 'cat-school-subjects',
    handle: 'blue_pen',
    mentor_id: 'usr-mentor-1',
    created_at: '2026-10-26T11:20:00.000Z',
    delayMinutes: 95,
    content:
      'Bhaiya mujhe fractions add karna bilkul smjh nhi aata. Jaise 1/2 + 1/3 ko 2/5 kyu nhi likh sakte? School me sir ne board pe kr diya par mujhe samajh nhi aaya.',
    reply:
      'Ek roti ka example socho. 1/2 matlab aadhi roti, aur 1/3 matlab ek roti ke 3 barabar tukdon mein se 1 tukda. Agar 2/5 bolenge toh woh aadhi roti se bhi kam ho jayega, jo galat hai. Fractions add karne ke liye neeche wale numbers (denominator) same karne padte hain, matlab tukdon ka size barabar karna. 2 aur 3 ka LCM 6 hota hai, toh 1/2 ban gaya 3/6 aur 1/3 ban gaya 2/6. Ab upar wale jod do: 3/6 + 2/6 = 5/6. Roz 4-5 aise sums practice kar lo, aaram se aa jayega.',
  },
  {
    id: 'dbt-202',
    reference_code: 'EMP-3482',
    category_id: 'cat-school-subjects',
    handle: 'Curious Student',
    mentor_id: 'usr-mentor-1',
    created_at: '2026-10-27T13:15:00.000Z',
    delayMinutes: 140,
    content:
      'Bhaiya science me photosynthesis aur respiration me kya difference hai? Mujhe lagta tha plants sirf oxygen dete hain, wo raat ko carbon dioxide kyu chhodte hain?',
    reply:
      'Plants bhi living things hain, toh unhe bhi 24 ghante saans (respiration) leni padti hai jisme wo oxygen lete hain aur CO2 chhodte hain. Din mein dhoop hoti hai toh photosynthesis chalta hai jisme wo bahut saari CO2 leke zyada oxygen nikalte hain, isliye din mein overall oxygen hi milti hai. Raat ko dhoop nahi hoti toh photosynthesis band ho jata hai, sirf respiration chalta rehta hai. Isliye raat ko plants CO2 chhodte hain.',
  },
  {
    id: 'dbt-203',
    reference_code: 'EMP-4719',
    category_id: 'cat-school-subjects',
    handle: 'shinchan',
    mentor_id: 'usr-mentor-1',
    created_at: '2026-10-28T06:40:00.000Z',
    delayMinutes: 65,
    content:
      'Sir BODMAS wale sums me hamesha galat answer aata hai, khaaskar jab minus aur bracket dono ho jaise 12 - (4 + 2 x 3). Easy trick bta do plz.',
    reply:
      'BODMAS ka order yaad rakho: pehle Bracket, phir Of/Power, phir Divide, Multiply, Add, aur last mein Subtract. Tumhare sawal 12 - (4 + 2 x 3) mein pehle bracket ke andar jao. Andar + aur x dono hain, par Multiply pehle hoga, toh 2 x 3 = 6. Ab bracket bana (4 + 6) = 10. Phir bahar wala karo: 12 - 10 = 2. Ek simple aadat daalo, ek line mein sirf ek hi cheez solve karo aur baaki pura question neeche waise hi utaar lo. Galti nahi hogi.',
  },
  {
    id: 'dbt-204',
    reference_code: 'EMP-5893',
    category_id: 'cat-school-subjects',
    handle: 'mango22',
    mentor_id: 'usr-mentor-1',
    created_at: '2026-10-29T12:50:00.000Z',
    delayMinutes: 210,
    content:
      'Bhaiya 9th me science ke chemical equations balance karna smjh nhi aa rha. Jaise H2 + O2 -> H2O me aage 2 kyu lagate hain, neeche chota 2 kyu nhi laga dete?',
    reply:
      'Neeche wala chota number (subscript) change karne se compound hi badal jata hai. Jaise H2O paani hai, par agar H2O2 likh doge toh woh Hydrogen Peroxide ban jayega jo bilkul alag chemical hai. Isliye formula ke andar kuch change nahi karte, sirf aage bada number lagate hain.\n\nH2 + O2 -> H2O mein left mein 2 O hain aur right mein 1 O. Toh right mein H2O ke aage 2 lagao: 2H2O (ab 4 H aur 2 O ho gaye). Phir left mein H2 ke aage 2 laga do: 2H2 + O2 -> 2H2O. Dono side barabar ho gaye.',
  },
  {
    id: 'dbt-205',
    reference_code: 'EMP-6314',
    category_id: 'cat-school-subjects',
    handle: 'backbencher',
    mentor_id: 'usr-mentor-1',
    created_at: '2026-10-30T14:10:00.000Z',
    delayMinutes: 185,
    content:
      'Sir 10th me Trigonometry bilkul sir ke upar se ja rhi hai. Sin cos tan kya hota hai aur formula yaad nahi rehte, board me pakka fail ho jaunga kya?',
    reply:
      'Bhai fail nahi hoge, shuru mein sabko trigonometry ajeeb lagti hai. Ye bas ek right-angled triangle ki 3 sides (P, B, H) ke ratios hain. Purani trick yaad kar lo: "Pandit Badri Prasad / Har Har Bole". Isse P/H = Sin, B/H = Cos, P/B = Tan banta hai, aur inka ulta Cosec, Sec, Cot hota hai. Pehle 0, 30, 45, 60, 90 degree wali table banana seekho, aur NCERT exercise 8.1 aur 8.2 ke solved examples bina dekhe try karo. 1 hafte mein kaafi clear ho jayega.',
  },
  {
    id: 'dbt-206',
    reference_code: 'EMP-7105',
    category_id: 'cat-school-subjects',
    handle: 'notebook',
    mentor_id: 'usr-mentor-1',
    created_at: '2026-10-31T10:30:00.000Z',
    delayMinutes: 110,
    content:
      'Sir school me english grammar me is/am/are aur was/were aur has/have me bhot confusion hota hai. Exam me fill in the blanks galat ho jate hain.',
    reply:
      'Isko 3 chote rules mein yaad rakho:\n- Present (abhi): I ke saath "am", ek person (he/she/Ram/it) ke saath "is", aur zyada logon (we/they/you) ke saath "are".\n- Past (pehle): ek ke saath "was" (I/he/she), zyada ke saath "were" (we/they/you).\n- Paas hona batane ke liye: he/she/ek naam ke saath "has" (He has a pen), aur I/you/we/they ke saath "have" (I have a book).\n\nRoz apni copy mein 5 simple sentences banao, exam mein confusion khatam ho jayega.',
  },
  {
    id: 'dbt-207',
    reference_code: 'EMP-8420',
    category_id: 'cat-school-subjects',
    handle: 'shadow99',
    mentor_id: 'usr-mentor-1',
    created_at: '2026-11-01T13:45:00.000Z',
    delayMinutes: 260,
    content:
      'Bhaiya 9th physics me velocity aur speed me kya farak hai? Dono ka formula distance/time hi toh lagta hai na? Teacher ne bas definition likhwa di.',
    reply:
      'Dekho dono same lagte hain par ek chota farak hai: Speed mein sirf tez chalna dekhte hain (jaise cycle 15 km/hr), direction ka koi matlab nahi. Velocity mein direction bhi jud jati hai (jaise 15 km/hr North ki taraf).\n\nExample lo: tum ghar se school 1 km gaye aur wapas ghar aa gaye. Total distance 2 km hua toh speed kuch aayegi. Par tum wapas wahin pahunch gaye jahan se chale the, toh displacement 0 ho gaya aur velocity bhi 0. Bas itna yaad rakho: speed mein direction nahi hoti, velocity mein hoti hai.',
  },
  {
    id: 'dbt-208',
    reference_code: 'EMP-1936',
    category_id: 'cat-school-subjects',
    handle: 'Curious Student',
    mentor_id: 'usr-mentor-1',
    created_at: '2026-11-02T15:05:00.000Z',
    delayMinutes: 175,
    content:
      "Sir class 10 electricity chapter me Ohm's law V = IR aur series parallel circuit ke numericals nahi bante. Kaise samjhu ye sab?",
    reply:
      'Electricity ko paani ke pipe ki tarah samjho. Voltage (V) matlab paani ka pressure, Current (I) matlab paani kitni tez beh raha hai, aur Resistance (R) matlab pipe mein kitni rukawat hai. Pressure badhega toh current badhega, yahi V = IR hai.\n\nCircuits mein Series matlab sab ek hi line mein lage hain, toh R = R1 + R2 seedha jud jata hai. Parallel mein alag raste hote hain, wahan 1/R = 1/R1 + 1/R2 lagta hai. Numericals solve karte time pehle side mein Given likh liya karo (V=?, I=?, R=?), usse formula khud click ho jata hai.',
  },
  {
    id: 'dbt-209',
    reference_code: 'EMP-2864',
    category_id: 'cat-school-subjects',
    handle: 'doraemon',
    mentor_id: 'usr-mentor-1',
    created_at: '2026-11-03T11:10:00.000Z',
    delayMinutes: 50,
    content:
      'Bhaiya area aur perimeter me hamesha confuse ho jata hu ki kis question me konsa formula lagana hai. Word problem padh ke kaise pata chale?',
    reply:
      'Ek khet ya park ka example yaad rakho. Perimeter matlab sirf chaaron taraf ki boundary, jaise taar ya fence lagana ya park ke chaaron taraf daudna. Agar sawal mein "fence", "boundary", "border" ya "around" likha ho toh Perimeter nikalo.\n\nArea matlab andar ki poori jagah, jaise farsh pe tiles lagana, diwar paint karna, ya ghaas ugana. Unit se bhi pakad sakte ho: Perimeter cm/m mein aata hai aur Area sq cm ya sq m mein.',
  },
  {
    id: 'dbt-210',
    reference_code: 'EMP-3951',
    category_id: 'cat-school-subjects',
    handle: 'chai_biscuit',
    mentor_id: 'usr-mentor-1',
    created_at: '2026-11-04T12:25:00.000Z',
    delayMinutes: 230,
    content:
      'Bhaiya SST aur History me itni saari dates aur bade bade answers kaise yaad rakhu? Ratta maarti hu par 2 din baad sab bhool jati hu.',
    reply:
      'History ratta maarne se sach mein 2 din mein bhool jaogi. Har chapter ko ek kahani ki tarah padho aur ek page pe choti timeline bana lo, sirf 5-6 main saal aur aage ek line (jaise 1919 Jallianwala Bagh, 1920 Non-Cooperation, 1930 Dandi March). Bade answers mein pura paragraph mat rato, sirf 4-5 main headings yaad rakho aur exam mein unhe apne simple words mein points bana kar likh do. Board checking mein bullet points pe zyada achhe marks milte hain.',
  },
  {
    id: 'dbt-211',
    reference_code: 'EMP-4508',
    category_id: 'cat-school-subjects',
    handle: 'pikachu07',
    mentor_id: 'usr-mentor-1',
    created_at: '2026-11-05T07:15:00.000Z',
    delayMinutes: 80,
    content:
      'Sir science me mitochondria ko powerhouse of the cell kyu bolte hain? Cell humari body me dikhta kyu nhi hai?',
    reply:
      'Hamari body crore-on chote cells se bani hai, bilkul waise jaise ghar eenton se banta hai. Ek cell itna chota hota hai ki bina microscope ke nahi dikhta. Ab har cell ko kaam karne ke liye energy chahiye hoti hai. Jo khana (glucose) aur oxygen cell ke andar jata hai, mitochondria usko energy (ATP) mein badalta hai, jaise ghar mein inverter ya bijli ghar power deta hai. Isliye usko powerhouse of the cell kehte hain.',
  },
  {
    id: 'dbt-212',
    reference_code: 'EMP-5267',
    category_id: 'cat-school-subjects',
    handle: 'kuchbhi',
    mentor_id: 'usr-mentor-1',
    created_at: '2026-11-06T14:40:00.000Z',
    delayMinutes: 310,
    content:
      'Bhaiya quadratic equation me middle term split karne me bhot time lag jata hai jaise x^2 + 7x + 12 = 0. Koi aasaan tarika hai sochne ka?',
    reply:
      'Simple tarika hai bhai. x^2 + 7x + 12 = 0 mein last wala number 12 aur beech wala 7 dekho. Aise do numbers socho jinko multiply karke 12 aaye aur add karke 7. 12 ke pairs check karo: 1x12 (jod 13), 2x6 (jod 8), 3x4 (jod 7, mil gaya!). Bas ab 7x ko 3x + 4x likh do: x^2 + 3x + 4x + 12 = 0 -> x(x+3) + 4(x+3) = 0 -> (x+3)(x+4) = 0, toh x = -3 ya -4. Aur agar kabhi factors jaldi na milein toh 10th ka quadratic formula seedha laga sakte ho.',
  },
  {
    id: 'dbt-213',
    reference_code: 'EMP-6681',
    category_id: 'cat-school-subjects',
    handle: 'lemon_tea',
    mentor_id: 'usr-mentor-1',
    created_at: '2026-11-07T11:55:00.000Z',
    delayMinutes: 125,
    content:
      'Bhaiya acids aur bases me kya antar hota hai? Ghar me konsi cheezein acid hoti hain aur konsi base? Practical school me hua nhi toh samajh nhi aaya.',
    reply:
      'Apne kitchen mein hi dono mil jayenge. Acids ka taste khatta (sour) hota hai, jaise nimbu (citric acid), dahi (lactic acid), imli aur sirka (acetic acid). Ye blue litmus paper ko red kar dete hain. Bases ka taste kadwa (bitter) hota hai aur chhune mein sabun jaise chikne lagte hain, jaise nahane ka sabun, baking soda aur toothpaste. Ye red litmus ko blue kar dete hain. Yaad rakhne ke liye bas "ABR" (Acid turns Blue to Red) yaad kar lo.',
  },

  // B. STEM Careers & Future / Next Steps (11 entries)
  {
    id: 'dbt-214',
    reference_code: 'EMP-7392',
    category_id: 'cat-stem-careers',
    handle: 'Curious Student',
    mentor_id: 'usr-admin-1',
    created_at: '2026-11-08T13:20:00.000Z',
    delayMinutes: 245,
    content:
      'Sir mai 10th me hu aur samajh nhi aa rha 11th me Science lu, Commerce ya Arts. Ghar wale bol rahe hain Science le lo par meri Maths aur Physics thodi weak hai. Kya karu?',
    reply:
      'Sirf Science lene se hi career banta hai, ye baat bilkul sahi nahi hai. Agar Biology mein interest hai aur Maths weak hai toh PCB (Medical, Pharmacy, Nursing, Biotech) dekh sakte ho. Agar Science bilkul pasand nahi hai toh Commerce (Accounting, Banking, CA, BBA, Digital Marketing) ya Arts (Teaching, Law, SSC, Civil Services, Design) mein bhi bhot achhe options hain. Ghar walon ko aaram se baith ke samjhao ki jis subject mein interest hoga usme achhe marks aayenge, zabardasti Science lene se 11th-12th mein sirf pressure badhta hai.',
  },
  {
    id: 'dbt-215',
    reference_code: 'EMP-8154',
    category_id: 'cat-stem-careers',
    handle: 'anon_01',
    mentor_id: 'usr-admin-1',
    created_at: '2026-11-09T14:30:00.000Z',
    delayMinutes: 190,
    content:
      'Bhaiya mere ghar ki financial condition zyada achi nahi hai, papa private job karte hain. 10th ke baad mujhe 11th-12th karni chahiye ya Polytechnic diploma ya ITI? Jaldi job kis me milti hai?',
    reply:
      'Aisi situation mein practical sochna sabse sahi rehta hai bhai. Teeno options ka hisaab aisa hai:\n- Government ITI (1-2 saal): Electrician, Fitter ya COPA (Computer) trades ki fees bahut kam hoti hai aur 18 saal ke baad Railway ya technician jobs jaldi mil sakti hain.\n- Government Polytechnic Diploma (3 saal, state entrance exam se): Fees lagbhag 5,000 se 15,000 saal ki hoti hai. Iske baad Junior Engineer ya technical jobs milti hain, aur baad mein chaaho toh seedha B.Tech 2nd year (lateral entry) bhi kar sakte ho.\n- 11th-12th govt school se karke saath mein koi computer ya typing skill seekhna.\n\nMere hisaab se apne state ka Polytechnic entrance form zaroor dekhna, woh kam kharche mein sabse solid option hai.',
  },
  {
    id: 'dbt-216',
    reference_code: 'EMP-1628',
    category_id: 'cat-stem-careers',
    handle: 'nightowl',
    mentor_id: 'usr-mentor-1',
    created_at: '2026-11-10T12:15:00.000Z',
    delayMinutes: 155,
    content:
      'Bhaiya mai Hindi medium local school se padh rha hu. Agar mai aage software engineer ya computer field me jana chahu toh kya English weak hone ki wajah se dikkat aayegi?',
    reply:
      'Shuru mein thoda ajeeb lagta hai, ye sach hai, par ye koi badi rukawat nahi banti. India mein bahut saare software engineers aur IITians Hindi medium aur chote shehron ke schools se hi nikle hain. Coding mein heavy English grammar nahi chahiye, sirf basic samajh aur logic chahiye. Abhi se roz 15 minute tech/science ke basic English words padho aur YouTube pe CodeWithHarry ya Apna College jaise Hindi channels se thoda-thoda dekhna shuru karo. 1-2 saal mein technical English apne aap set ho jayegi.',
  },
  {
    id: 'dbt-217',
    reference_code: 'EMP-2749',
    category_id: 'cat-stem-careers',
    handle: 'patanahi',
    mentor_id: 'usr-admin-1',
    created_at: '2026-11-11T11:40:00.000Z',
    delayMinutes: 280,
    content:
      'Bhaiya hamare yahan coaching bhot mehangi hai, papa afford nhi kar sakte. Kya bina coaching ke sirf school aur phone se padh kar 10th me 85%+ ya aage koi acha exam crack kar sakte hain?',
    reply:
      'Haan bilkul aa sakte hain, 10th board ke liye mehangi coaching ki zaroorat nahi hoti. Asli cheez NCERT book hai jo school mein milti hai aur DIKSHA app pe bhi free hai. Bas 3 cheezein dhang se karo: NCERT ke solved examples aur back questions 2 baar khud haath se solve karo, jo topic samajh na aaye woh YouTube pe Magnet Brains, Khan Academy Hindi ya Dear Sir se dekh lo, aur pichle 5 saal ke board papers solve kar lo. Roz 2-3 ghante bina phone chalaye padh lo toh 85% aaram se aa jate hain.',
  },
  {
    id: 'dbt-218',
    reference_code: 'EMP-3810',
    category_id: 'cat-stem-careers',
    handle: 'zero',
    mentor_id: 'usr-mentor-1',
    created_at: '2026-11-12T15:20:00.000Z',
    delayMinutes: 340,
    content:
      'Sir mere exams me hamesha 55-60% marks hi aate hain. Sab bolte hain tera kuch nhi hoga. Kya average marks wale students ko bhi achi job ya career mil sakta hai?',
    reply:
      'Logo ki baatein dil pe mat lo bhai, 10th ke 55-60% marks se life khatam nahi hoti. Bahar job duniya mein marks se zyada ye dekha jata hai ki tumhe kaam kya aata hai. Agar tum computer skills (Excel, Tally, Graphic Design, Video Editing ya Web Development) seekh lo, ya ITI/Polytechnic karo, ya phir SSC CHSL/MTS, Railway, Police aur Defence exams ki tayari karo (jahan sirf pass percentage chahiye aur entrance clear karna hota hai), toh achi job mil sakti hai. Marks ka rona chhodo aur roz 1 ghanta apni basics aur ek practical skill pe lagao.',
  },
  {
    id: 'dbt-219',
    reference_code: 'EMP-4926',
    category_id: 'cat-stem-careers',
    handle: 'cloud9',
    mentor_id: 'usr-admin-1',
    created_at: '2026-11-13T10:50:00.000Z',
    delayMinutes: 200,
    content:
      'Bhaiya mujhe bade hoke doctor banna hai ya medical line me jana hai par MBBS ki fees toh lakho me hoti hai na? Kam paise me medical line me jaane ka koi rasta hai kya?',
    reply:
      'Kam paise mein bhi medical line mein jaane ke achhe raste hain. Pehla hai NEET clear karke Government Medical College lena, wahan MBBS ki fees private jaisi laakhon mein nahi hoti balki kuch hazaar rupaye saal ki hoti hai. Doosra option hai 12th Biology ke baad Government college se B.Sc Nursing ya GNM, jisme AIIMS aur sarkari hospitals mein salary bhot achhi milti hai. Teesra hai Paramedical courses jaise Lab Technician, X-Ray, Physiotherapy ya D.Pharm, jinki har kasbe aur shehar mein demand rehti hai. Abhi 9th-10th mein Biology NCERT pakki rakho.',
  },
  {
    id: 'dbt-220',
    reference_code: 'EMP-5374',
    category_id: 'cat-stem-careers',
    handle: 'ironman',
    mentor_id: 'usr-mentor-1',
    created_at: '2026-11-13T13:10:00.000Z',
    delayMinutes: 85,
    content:
      'Bhaiya mujhe bade hoke video games banane wala engineer banna hai. Mai abhi 7th me hu, mujhe abhi se kya padhna chahiye?',
    reply:
      'Badhiya interest hai bhai. Games banane walon ko Game Developer kehte hain, aur isme Maths (especially Geometry aur Coordinates) aur Coding dono kaam aati hain. Abhi 7th mein ho toh pehle school ki Maths aur English theek rakho. Agar school lab mein kabhi computer mile toh scratch.mit.edu try karna, usme bina mushkil code likhe drag-and-drop se chote games bana sakte ho. Aage 11th-12th mein Maths + Computer le kar B.Tech ya BCA kar sakte ho.',
  },
  {
    id: 'dbt-221',
    reference_code: 'EMP-6490',
    category_id: 'cat-stem-careers',
    handle: 'Curious Student',
    mentor_id: 'usr-admin-1',
    created_at: '2026-11-14T12:05:00.000Z',
    delayMinutes: 165,
    content:
      'Sir kya 8th-10th ke students ke liye koi government scholarship milti hai? Mere papa kisan hain aur aage ki padhai ke liye paise ki dikkat hoti hai.',
    reply:
      'Haan milti hain, aur kaafi students ko pata nahi hota. Agar 8th mein ho toh NMMS (National Means-cum-Merit Scholarship) exam hota hai, pass karne par 9th se 12th tak har saal Rs 12,000 seedha account mein aate hain. 9th-10th aur 11th-12th ke liye National Scholarship Portal (scholarships.gov.in) pe Pre-Matric aur Post-Matric scholarships milti hain. Iske alawa apne state ka scholarship portal aur Jawahar Navodaya Vidyalaya (JNV) ka Class 9 ya 11 lateral entry form bhi check karna, wahan padhai aur hostel bilkul free hota hai. School office ya teacher se NSP form ke baare mein zaroor poochna.',
  },
  {
    id: 'dbt-222',
    reference_code: 'EMP-7518',
    category_id: 'cat-stem-careers',
    handle: 'panda',
    mentor_id: 'usr-admin-1',
    created_at: '2026-11-15T11:30:00.000Z',
    delayMinutes: 295,
    content:
      'Bhaiya mujhe computer ya tech field me job karni hai par ghar wale bade shehar ya hostel bhejne ke liye mana kar rahe hain aur kharcha bhi bhot hota hai. Kya apne town ya ghar se reh kar achi job ya kaam mil sakta hai?',
    reply:
      'Bahut saare small-town students ke saath ye problem hoti hai bhai, par aajkal internet ki wajah se ghar ya apne town mein reh kar bhi kaam mil jata hai.\n\nApne hi district ke govt college se BCA, B.Sc (CS) ya NIELIT ka O-Level diploma kar sakte ho, fees bhi kam rehti hai. Saath mein ghar se hone wali skills seekho jaise Advanced Excel, Graphic Design (Canva), Video Editing, Digital Marketing ya Web Design. Aur apne hi town mein Banking, Teaching ya Government Computer Operator / CSC jobs bhi solid options hain. Jab ghar walon ko lagega ki tum serious ho, toh support apne aap milne lagega.',
  },
  {
    id: 'dbt-223',
    reference_code: 'EMP-8643',
    category_id: 'cat-stem-careers',
    handle: 'falcon',
    mentor_id: 'usr-mentor-1',
    created_at: '2026-11-16T14:00:00.000Z',
    delayMinutes: 130,
    content:
      'Bhaiya mujhe Indian Army ya Airforce me officer ya technical post me jana hai. 10th ke baad kya stream leni padegi aur kya taiyari karni hoti hai?',
    reply:
      'Defence mein jaane ke 2 main raste hain. Officer banne ke liye 12th mein NDA exam dete hain: Army ke liye koi bhi stream chalegi, par Air Force aur Navy ke liye 11th-12th mein PCM (Physics, Chemistry, Maths) zaroori hai. Doosra rasta Agniveer aur technical soldier entries hain jo 10th aur 12th ke baad aati hain. Abhi 9th-10th se Maths aur English strong rakho, roz subah 20-30 minute running aur pushups ki aadat daalo, aur thoda current affairs/GK padhte raho.',
  },
  {
    id: 'dbt-224',
    reference_code: 'EMP-1285',
    category_id: 'cat-stem-careers',
    handle: 'confused',
    mentor_id: 'usr-mentor-1',
    created_at: '2026-11-17T10:15:00.000Z',
    delayMinutes: 215,
    content:
      'Sir kya bina Maths liye (sirf Commerce ya Arts se) bhi computer aur coding ki line me ja sakte hain? Mujhe computer chalana bhot pasand hai par Maths bhot hard lagti hai.',
    reply:
      'Haan bilkul ja sakte ho, ye purani baat hai ki sirf PCM wale hi IT mein ja sakte hain. 12th Commerce ya Arts ke baad bhi bahut saari universities mein BCA (Bachelor of Computer Applications) mil jata hai. Iske alawa NIELIT ka CCC aur O-Level govt diploma kar sakte ho. Web Design (HTML, CSS, JavaScript), UI/UX Design, Digital Marketing aur Tally mein heavy Maths ka use nahi hota, bas logic aur practice chahiye. 10th ki Maths pass kar lo aur computer wala interest mat chhodna.',
  },

  // C. Computer Basics (6 entries)
  {
    id: 'dbt-225',
    reference_code: 'EMP-2394',
    category_id: 'cat-comp-basics',
    handle: 'samosa',
    mentor_id: 'usr-mentor-1',
    created_at: '2026-11-17T13:50:00.000Z',
    delayMinutes: 70,
    content:
      'Bhaiya hamare school computer lab me bas 5 computer hain aur 40 bache hote hain, hafte me mushkil se 10 minute milte hain. Ghar pe laptop nahi hai toh computer aur typing kaise seekhu?',
    reply:
      'Local schools mein ye bhot common problem hai bhai, par chota jugaad kar sakte ho. Lab mein jo 10 minute milte hain, usme idhar-udhar click karne ke bajay har baar ek fixed kaam practice karo (ek din MS Word mein application type karo, agle hafte Excel mein marksheet table). Ghar pe agar smartphone hai toh 20-30 rupaye ka OTG cable aata hai, kabhi sasta second-hand USB keyboard mil jaye toh phone se laga kar Google Docs mein PC jaisi typing practice kar sakte ho. Baaki paper pe keyboard bana ke finger positions (ASDF aur JKL;) yaad kar lo.',
  },
  {
    id: 'dbt-226',
    reference_code: 'EMP-3561',
    category_id: 'cat-comp-basics',
    handle: 'starlight',
    mentor_id: 'usr-mentor-1',
    created_at: '2026-11-18T06:30:00.000Z',
    delayMinutes: 45,
    content:
      'Bhaiya school me computer practical me MS Word me project banana hai par mujhe Ctrl+C, Ctrl+V ke alawa koi shortcut aur page set karna nhi aata. Main shortcuts bta do plz.',
    reply:
      'MS Word ke ye basic shortcuts yaad kar lo, kaam bahut fast ho jayega: Ctrl+C (Copy), Ctrl+V (Paste), Ctrl+X (Cut), Ctrl+Z (Undo, koi galti ho jaye toh wapas theek karne ke liye), Ctrl+S (Save, har 2 minute mein dabate rehna taaki light jane par file na ude), Ctrl+B (Bold), Ctrl+A (Select All) aur Ctrl+P (Print). Project clean dikhane ke liye heading size 16 + Bold rakho, baaki text size 12, aur upar Insert -> Picture se ek-do relevant photos daal do.',
  },
  {
    id: 'dbt-227',
    reference_code: 'EMP-4672',
    category_id: 'cat-comp-basics',
    handle: 'xyz',
    mentor_id: 'usr-mentor-1',
    created_at: '2026-11-18T12:10:00.000Z',
    delayMinutes: 115,
    content:
      'Sir school ka scholarship form bharne ke liye documents ka PDF banana aur email bhejna hai. Cyber cafe wale 100 rupaye maang rahe hain. Phone se free me PDF aur email kaise banate hain?',
    reply:
      '100 rupaye dene ki bilkul zaroorat nahi hai, phone se 5 minute mein free mein ho jata hai. Har Android phone mein Google Drive app hota hai: usko kholo, neeche "+" button dabao aur "Scan" select karo. Achhi roshni mein document ki seedhi photo lo, crop karke save kar do, PDF ban gaya. Phir Gmail app khol kar Compose dabao, "To" mein email ID likho, Subject daalo, upar pin (paperclip) icon se PDF attach karo aur Send daba do. Bhejne se pehle ek baar PDF khol ke check kar lena ki text blur toh nahi hai.',
  },
  {
    id: 'dbt-228',
    reference_code: 'EMP-5789',
    category_id: 'cat-comp-basics',
    handle: 'Curious Student',
    mentor_id: 'usr-mentor-1',
    created_at: '2026-11-19T07:05:00.000Z',
    delayMinutes: 60,
    content:
      'Bhaiya mera phone ya school ka computer baar baar hang kyu ho jata hai? Kya isme virus ghus jata hai? Virus hota kya hai asli me?',
    reply:
      'Computer virus koi asli keeda nahi hota, ye ek kharab program (code) hota hai jo bina bataye PC ya phone mein ghus kar files kharab karta hai ya device slow kar deta hai. Lekin har baar hang hone ka matlab virus nahi hota. Zyadatar phone aur purane school PC storage full hone, ek saath bhot saare apps khule rehne (RAM bhar jana), ya purane software ki wajah se hang hote hain. Faltu WhatsApp videos aur unused apps delete karo, aur Play Store ke bahar se random APK files ya unknown pen drive kabhi mat lagao.',
  },
  {
    id: 'dbt-229',
    reference_code: 'EMP-6835',
    category_id: 'cat-comp-basics',
    handle: 'jio_user',
    mentor_id: 'usr-mentor-1',
    created_at: '2026-11-19T14:20:00.000Z',
    delayMinutes: 195,
    content:
      'Sir ye MB, GB aur WiFi vs mobile data me kya farak hota hai? Mere papa ke phone me 1.5 GB roz milta hai par 2 video dekhne me hi khatam ho jata hai.',
    reply:
      '1 GB = 1024 MB hota hai. Jab YouTube pe video HD (1080p) mein chalta hai toh 1 ghante mein hi 1 GB se zyada data khatam ho jata hai. YouTube mein video ke upar Settings (gear icon) -> Quality -> 360p ya Data Saver set kar do, phir 1 ghante mein sirf 150-200 MB lagega aur 1.5 GB poora din chal jayega. Aur farak ye hai ki Mobile Data SIM card se tower ke through aata hai (daily limit ke saath), jabki WiFi router/cable se aata hai jisme zyada ya unlimited data milta hai.',
  },
  {
    id: 'dbt-230',
    reference_code: 'EMP-7941',
    category_id: 'cat-comp-basics',
    handle: 'luffy',
    mentor_id: 'usr-mentor-1',
    created_at: '2026-11-20T06:50:00.000Z',
    delayMinutes: 105,
    content:
      'Bhaiya kya bina laptop ke sirf android phone se coding ya HTML website banana seekh sakte hain? Mere paas abhi laptop lene ke paise nhi hain.',
    reply:
      'Haan bhai phone se aaram se shuru kar sakte ho, abhi laptop ki zaroorat nahi hai. Play Store pe free aur halke apps mil jate hain: HTML/CSS/JS ke liye "Spck Editor" ya "TrebEdit", aur Python ke liye "Pydroid 3". Browser mein W3Schools ya Programiz pe bhi practice kar sakte ho. Roz 30 minute chote programs banao, jaise apna simple webpage ya calculator. College pahunchne tak basics itne pakke ho jayenge ki laptop milte hi kaafi aage nikal jaoge.',
  },

  // D. Cyber Safety (5 entries)
  {
    id: 'dbt-231',
    reference_code: 'EMP-8219',
    category_id: 'cat-cyber-safety',
    handle: 'booyah',
    mentor_id: 'usr-mentor-1',
    created_at: '2026-11-20T12:40:00.000Z',
    delayMinutes: 35,
    content:
      'Bhaiya ek website pe likha tha ki Free Fire ID aur password dalo toh 5000 free diamonds milenge. Mere dost ne dala aur uska account chala gaya. Kya wo wapas mil sakta hai aur aisi sites kaise pehchane?',
    reply:
      'Ye 100% phishing scam hai bhai. Garena, BGMI ya koi bhi game company kabhi kisi doosri website pe password maang kar free diamonds ya UC nahi deti. Apne dost ko bolo ki turant us Google ya Facebook account ka password badle jisse game linked tha, 2-Step Verification on kare, aur official game support mein report daale. Aage se kisi bhi site pe "Free Diamonds / Free Recharge / Free iPhone" likha dikhe toh kabhi login mat karna.',
  },
  {
    id: 'dbt-232',
    reference_code: 'EMP-1540',
    category_id: 'cat-cyber-safety',
    handle: 'batman',
    mentor_id: 'usr-admin-1',
    created_at: '2026-11-20T15:15:00.000Z',
    delayMinutes: 55,
    content:
      'Sir papa ke phone pe WhatsApp pe message aaya ki "Aapne 25 lakh KBC lottery jeeti hai, apna bank number aur OTP bhejo". Papa bol rahe the shayad sach ho, maine mana kiya. Ye fake hota hai na?',
    reply:
      'Bahut achha kiya mana kar diya, papa ke paise bach gaye. Ye bilkul fake fraud hai. KBC ya koi bhi bank kabhi WhatsApp pe lottery nahi bhejta aur na kabhi OTP, ATM PIN ya UPI PIN maangta hai. OTP ghar ki chaabi jaisa hota hai, kisi ko mat do. Papa ko bolna ki us number ko turant Block aur Report kar dein. Agar kabhi kisi ke saath aisa scam ho jaye toh National Cyber Crime Helpline 1930 pe turant call karna chahiye.',
  },
  {
    id: 'dbt-233',
    reference_code: 'EMP-2603',
    category_id: 'cat-cyber-safety',
    handle: 'ghost404',
    mentor_id: 'usr-admin-1',
    created_at: '2026-11-21T07:30:00.000Z',
    delayMinutes: 40,
    content:
      'Bhaiya Instagram par kisi ne mere naam aur school ki photo laga kar fake account bana liya hai aur doston ko ajeeb messages bhej rha hai. Mujhe bhot dar lag rha hai, ghar par batane me bhi dar lagta hai. Kya karu?',
    reply:
      'Daro mat bhai, isme tumhari koi galti nahi hai. Turant ye kaam karo:\n- Us fake account ko bilkul reply mat karo aur na koi paisa ya personal details do.\n- Fake profile aur saare messages ka screenshot le kar save rakho.\n- Us account ko Instagram pe Report (Pretending to be someone / Harassment) aur Block kar do, aur apna account Settings -> Privacy mein ja kar Private kar lo.\n- Ghar mein mummy-papa, bade bhai ya kisi trusted teacher ko zaroor batao. Chhupane se aise log aur darate hain, batane se turant ruk jate hain. Zaroorat ho toh cybercrime.gov.in ya 1930 pe bhi complaint ho jati hai.',
  },
  {
    id: 'dbt-234',
    reference_code: 'EMP-3715',
    category_id: 'cat-cyber-safety',
    handle: 'Curious Student',
    mentor_id: 'usr-mentor-1',
    created_at: '2026-11-21T11:45:00.000Z',
    delayMinutes: 90,
    content:
      'Bhaiya cyber cafe me board exam aur scholarship ka form bharwaya tha, wahan maine apna Gmail login kiya tha. Baad me yaad aaya logout kiya tha ya nhi. Ab kya karu?',
    reply:
      'Achha hua yaad aa gaya. Abhi phone pe 2 minute ka kaam karo: myaccount.google.com kholo, Security tab mein jao aur "Your devices" par click karo. Wahan jo bhi unknown Windows PC ya cyber cafe wala computer dikhe, uspe tap karke "Sign out" kar do, aur apna Gmail password change kar lo. Agli baar cyber cafe mein hamesha Incognito Mode (Ctrl+Shift+N) mein login karna, "Save Password" pe kabhi Yes mat karna, aur uthne se pehle khud Sign Out karna.',
  },
  {
    id: 'dbt-235',
    reference_code: 'EMP-4827',
    category_id: 'cat-cyber-safety',
    handle: 'maggi',
    mentor_id: 'usr-mentor-1',
    created_at: '2026-11-21T14:55:00.000Z',
    delayMinutes: 120,
    content:
      'Sir Telegram aur Instagram reels me aata hai ki "sirf YouTube video like karo aur roz 2000 rupaye kamao, pehle 500 registration fee do". Kya ye real student job hoti hai?',
    reply:
      'Bhai bilkul fake scam hai, ek rupaya bhi mat dena. Simple rule yaad rakho: jo bhi "job" kaam shuru karne se pehle registration fee ya deposit maange, woh dhokha hai. Ye log shuru mein 100-150 rupaye bhej ke trust banate hain, phir "VIP task" bol ke 2000 se 10000 rupaye loot ke block kar dete hain. Aisi easy-money apps se door raho, skills seekho wahi asli kaam aayengi.',
  },

  // E. AI and ML (4 entries)
  {
    id: 'dbt-236',
    reference_code: 'EMP-5930',
    category_id: 'cat-ai-ml',
    handle: 'momo',
    mentor_id: 'usr-mentor-1',
    created_at: '2026-11-22T06:20:00.000Z',
    delayMinutes: 75,
    content:
      'Bhaiya mere dost ChatGPT se seedha apna homework aur essay copy karke likh lete hain. Kya ChatGPT use karna galat hai ya padhai ke liye sahi tarika kya hai?',
    reply:
      'ChatGPT use karna galat nahi hai, par bina samjhe copy-paste karne se tumhara hi loss hoga kyunki exam hall mein phone nahi milega. Better tarika hai ki isko free tutor ki tarah use karo. Jaise bolo: "Class 8 ka Force and Pressure chapter easy Hinglish mein examples ke saath samjhao" ya "Mera likha hua English paragraph check karke grammar mistakes batao". Bas facts hamesha NCERT book se ek baar mila lena kyunki AI kabhi kabhi galat answer bhi de deta hai.',
  },
  {
    id: 'dbt-237',
    reference_code: 'EMP-6174',
    category_id: 'cat-ai-ml',
    handle: 'matrix',
    mentor_id: 'usr-admin-1',
    created_at: '2026-11-22T10:45:00.000Z',
    delayMinutes: 160,
    content:
      'Bhaiya YouTube pe sab bol rahe hain ki AI aane se saari coding aur computer jobs khatam ho jayengi. Toh kya humein ab computer science padhna chhod dena chahiye?',
    reply:
      'Nahi bhai, aisa kuch nahi hai. Jab calculator aaya tha toh logon ne Maths padhna chhod diya tha kya? Nahi, bas kaam karne ka tarika badal gaya. AI un logon ke liye problem banega jo bina soche sirf repetitive copy-paste kaam karte hain. Jo log coding ka logic samajhte hain aur AI tools ko use karke jaldi problem solve kar sakte hain, unki demand aur badhegi. Isliye Computer Science bilkul mat chhodo.',
  },
  {
    id: 'dbt-238',
    reference_code: 'EMP-7286',
    category_id: 'cat-ai-ml',
    handle: 'virat18',
    mentor_id: 'usr-mentor-1',
    created_at: '2026-11-22T13:30:00.000Z',
    delayMinutes: 90,
    content:
      'Sir YouTube shorts aur Instagram reels ko kaise pata chal jata hai ki mujhe cricket aur tractor videos pasand hain? Kya koi insaan baith kar dekhta hai?',
    reply:
      'Koi insaan baith ke nahi dekhta bhai, iske peeche Machine Learning ka Recommendation Algorithm hota hai. Jab tum koi cricket video poora dekhte ho ya like karte ho aur koi doosra video 2 second mein swipe kar dete ho, toh YouTube ka system ye pattern note kar leta hai. Phir wo lakhon videos mein se wahi cheezein upar dikhata hai jinpe tum zyada der ruko. Agar tum 2-3 science ya study videos poora dekh ke like karoge toh feed mein woh bhi aane lagengi.',
  },
  {
    id: 'dbt-239',
    reference_code: 'EMP-8395',
    category_id: 'cat-ai-ml',
    handle: 'robox',
    mentor_id: 'usr-mentor-1',
    created_at: '2026-11-22T16:10:00.000Z',
    delayMinutes: 145,
    content:
      'Bhaiya AI aur Machine Learning kya hota hai aur agar mai 9th class se isme interest rakhta hu toh bilkul basic se kya seekhna shuru karu?',
    reply:
      'Normal coding mein hum computer ko har step ka rule likh ke dete hain, par Machine Learning mein hum usko hazaaron examples (data) dikhate hain aur woh khud pattern seekh leta hai. Jaise 10,000 billi aur kutte ki photo dikha do toh woh nayi photo pehchan lega.\n\n9th se shuru karna hai toh NCERT Maths mein Probability, Statistics aur Graphs achhe se padho, YouTube pe free Hindi playlists se Python ke basics seekho (phone pe Pydroid 3 mein chal jayega), aur Google ka "Teachable Machine" website try karo jahan bina coding ke 5 minute mein chota AI model bana sakte ho.',
  },

  // F. Other — Local School Struggles, Mindset, English & Time Management (4 entries)
  {
    id: 'dbt-240',
    reference_code: 'EMP-1852',
    category_id: 'cat-other',
    handle: 'Curious Student',
    mentor_id: 'usr-mentor-1',
    created_at: '2026-11-23T06:45:00.000Z',
    delayMinutes: 55,
    content:
      "Bhaiya class me teacher bahut tez padhate hain aur jab mai doubt poochti hu toh daant dete hain ki dhyan kahan tha, aur bache hasne lagte hain. Isliye ab mai poochti hi nahi hu, kya karu?",
    reply:
      "Doubt poochna bilkul bhi sharm ki baat nahi hai, aur jo bache haste hain unke khud ke concepts clear nahi hote. Agar class mein sabke saamne poochne mein ajeeb lagta hai toh period khatam hone ke baad sir ya ma'am se akele mein pooch liya karo, zyadatar teachers akele mein aaram se samjha dete hain. Jo samajh na aaye us topic ka naam copy mein likh lo aur ghar pe YouTube ya yahan EMPOWER portal pe pooch lo. Sawal poochna mat band karna.",
  },
  {
    id: 'dbt-241',
    reference_code: 'EMP-2964',
    category_id: 'cat-other',
    handle: 'sleepy',
    mentor_id: 'usr-admin-1',
    created_at: '2026-11-23T10:20:00.000Z',
    delayMinutes: 110,
    content:
      'Sir 10th ke board exams paas aa rahe hain aur mera syllabus abhi tak aadha bhi nahi hua hai. Raat ko neend nhi aati aur bhot tension ho rhi hai ki fail ho gaya toh ghar wale kya bolenge.',
    reply:
      'Bhai pehle toh ghabrao mat, abhi bhi time hai aur fail nahi hoge. Poora syllabus ek saath dekh kar tension hoti hai, toh har subject ke sabse zyada marks wale 5-6 chapters ki list banao aur pehle sirf unhe NCERT se khatam karo. Pichle 5 saal ke board papers zaroor dekhna, 60-70% sawal same topics se aate hain. Aur raat ko kam se kam 7 ghante so jao kyunki bina neend ke kuch yaad nahi rehta. Roz ek chapter ka chota target rakhoge toh 2 hafte mein confidence aa jayega.',
  },
  {
    id: 'dbt-242',
    reference_code: 'EMP-4109',
    category_id: 'cat-other',
    handle: 'sky',
    mentor_id: 'usr-mentor-1',
    created_at: '2026-11-23T13:15:00.000Z',
    delayMinutes: 80,
    content:
      'Bhaiya mujhe English padhne aur bolne me bhot sharam aati hai. Hamare school me koi English nhi bolta, par sab kehte hain aage bina English ke kuch nhi hoga. Ghar pe free me English kaise sudharu?',
    reply:
      'English sirf ek language hai, koi intelligence ka test nahi, toh sharam mat karo. Ghar pe bina coaching ke 3 choti aadatein daal lo: roz 10 minute apni English textbook ka 1 page zor se padho taaki bolne ki jhijhak khule, roz sirf 5 naye words unke Hindi matlab ke saath likh ke ek-ek sentence banao, aur mirror ke saamne 2 minute apna poora din simple English mein bolo ("Today I went to school..."). Galti ho toh hone do, wahan koi hansne wala nahi hoga. 2-3 mahine mein khud farak dikhega.',
  },
  {
    id: 'dbt-243',
    reference_code: 'EMP-5318',
    category_id: 'cat-other',
    handle: 'speedy',
    mentor_id: 'usr-mentor-1',
    created_at: '2026-11-23T15:30:00.000Z',
    delayMinutes: 135,
    content:
      'Bhaiya mujhe shaam ko papa ki dukaan pe baithna padta hai aur ghar me chota kamra hai jahan shor rehta hai. Phone bhi sirf raat ko 1 ghanta milta hai. Padhai ka time table kaise banau?',
    reply:
      'Ghar ki zimmedari ke saath padhna aasaan nahi hota bhai. Tumhare liye 8 ghante wala time table kaam nahi karega, chote slots nikalo: subah 5:30 se 7:00 jab ghar shaant rehta hai tab Maths ya Science padho. Dukaan pe jab customer na hon toh choti notebook se formulas ya SST points revise kar lo, din mein 40-45 minute aaram se nikal aate hain. Raat ko jab 1 ghanta phone mile toh pehle se fix rakho ki aaj kaunsa ek YouTube topic dekhna hai, reels mein time mat jaane dena. Din ke 3 focused ghante bhi bhot hote hain.',
  },
];

function validateEntries(entries) {
  const reservedCodes = new Set([
    'EMP-7821',
    'EMP-4390',
    'EMP-9125',
    'EMP-6042',
    'EMP-3158',
    'EMP-5520',
    'EMP-1449',
    'EMP-8046',
    'EMP-2416',
    'EMP-9999',
  ]);
  const seenIds = new Set();
  const seenCodes = new Set();

  for (const item of entries) {
    if (seenIds.has(item.id)) throw new Error(`Duplicate id: ${item.id}`);
    seenIds.add(item.id);

    if (reservedCodes.has(item.reference_code) || seenCodes.has(item.reference_code)) {
      throw new Error(`Reserved or duplicate reference_code: ${item.reference_code}`);
    }
    seenCodes.add(item.reference_code);

    if (!/^EMP-\d{4}$/.test(item.reference_code)) {
      throw new Error(`Invalid reference_code format: ${item.reference_code}`);
    }

    if (item.handle.length > 30 || !/^[a-zA-Z0-9_\- .]+$/.test(item.handle)) {
      throw new Error(`Invalid handle: ${item.handle}`);
    }

    if (item.content.length < 10 || item.content.length > 1500) {
      throw new Error(`Invalid content length for ${item.id}: ${item.content.length}`);
    }

    if (/[—–]/.test(item.content) || /[—–]/.test(item.reply)) {
      throw new Error(`Em/en dash found in ${item.id}`);
    }

    if (
      /<[^>]*>?/.test(item.content) ||
      /<[^>]*>?/.test(item.reply) ||
      /[<>]/.test(item.content.replace(/->/g, '')) ||
      /[<>]/.test(item.reply.replace(/->/g, ''))
    ) {
      throw new Error(`Unexpected raw < or > found in ${item.id}`);
    }

    if (/javascript:[^"']*/i.test(item.content) || /javascript:[^"']*/i.test(item.reply)) {
      throw new Error(`Disallowed javascript: pattern found in ${item.id}`);
    }

    if (/[ ]{2,}/.test(item.content) || /[ ]{2,}/.test(item.reply)) {
      throw new Error(`Repeated spaces found in ${item.id}`);
    }
  }
}

function buildRecords(entries) {
  const doubtRows = [];
  const responseRows = [];

  for (const item of entries) {
    const replyTimestamp = new Date(
      Date.parse(item.created_at) + item.delayMinutes * 60000
    ).toISOString();

    doubtRows.push({
      id: item.id,
      reference_code: item.reference_code,
      category_id: item.category_id,
      handle: item.handle,
      content: item.content,
      status: 'answered',
      created_at: item.created_at,
      updated_at: replyTimestamp,
    });

    responseRows.push({
      id: `resp-${item.id}`,
      doubt_id: item.id,
      mentor_id: item.mentor_id,
      content: item.reply,
      created_at: replyTimestamp,
      updated_at: replyTimestamp,
    });
  }

  return { doubtRows, responseRows };
}

async function seedSupabase(doubtRows, responseRows) {
  const env = loadEnvLocal();
  const supabaseUrl = cleanEnv(
    process.env.NEXT_PUBLIC_SUPABASE_URL ||
      process.env.SUPABASE_URL ||
      env.NEXT_PUBLIC_SUPABASE_URL ||
      env.SUPABASE_URL
  );
  const supabaseKey = cleanEnv(
    process.env.SUPABASE_SERVICE_ROLE_KEY ||
      process.env.NEXT_PUBLIC_SUPABASE_PUBLISHABLE_KEY ||
      process.env.SUPABASE_PUBLISHABLE_KEY ||
      process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY ||
      process.env.SUPABASE_ANON_KEY ||
      env.SUPABASE_SERVICE_ROLE_KEY ||
      env.NEXT_PUBLIC_SUPABASE_PUBLISHABLE_KEY ||
      env.SUPABASE_PUBLISHABLE_KEY ||
      env.NEXT_PUBLIC_SUPABASE_ANON_KEY ||
      env.SUPABASE_ANON_KEY
  );

  if (!supabaseUrl || !supabaseKey) {
    throw new Error('Supabase URL or key not found in environment or .env.local');
  }

  const supabase = createClient(supabaseUrl, supabaseKey, {
    auth: { persistSession: false, autoRefreshToken: false },
  });

  const { error: doubtErr } = await supabase
    .from('doubts')
    .upsert(doubtRows, { onConflict: 'id' });

  if (doubtErr) {
    throw new Error(`Supabase doubts upsert failed: ${JSON.stringify(doubtErr)}`);
  }

  const { error: respErr } = await supabase
    .from('responses')
    .upsert(responseRows, { onConflict: 'id' });

  if (respErr) {
    throw new Error(`Supabase responses upsert failed: ${JSON.stringify(respErr)}`);
  }

  const { count: totalDoubts, error: cntDbtErr } = await supabase
    .from('doubts')
    .select('*', { count: 'exact', head: true });
  if (cntDbtErr) throw cntDbtErr;

  const { count: totalResponses, error: cntRespErr } = await supabase
    .from('responses')
    .select('*', { count: 'exact', head: true });
  if (cntRespErr) throw cntRespErr;

  return {
    upsertedDoubts: doubtRows.length,
    upsertedResponses: responseRows.length,
    totalDoubts,
    totalResponses,
  };
}

function seedSqlite(doubtRows, responseRows) {
  const dbPath = process.env.DB_PATH || path.join(process.cwd(), 'empower.db');
  const db = new Database(dbPath);
  db.pragma('journal_mode = WAL');
  db.pragma('foreign_keys = ON');

  const upsertDoubt = db.prepare(`
    INSERT INTO doubts (id, reference_code, category_id, handle, content, status, created_at, updated_at)
    VALUES (@id, @reference_code, @category_id, @handle, @content, @status, @created_at, @updated_at)
    ON CONFLICT(id) DO UPDATE SET
      reference_code = excluded.reference_code,
      category_id = excluded.category_id,
      handle = excluded.handle,
      content = excluded.content,
      status = excluded.status,
      created_at = excluded.created_at,
      updated_at = excluded.updated_at
  `);

  const upsertResponse = db.prepare(`
    INSERT INTO responses (id, doubt_id, mentor_id, content, created_at, updated_at)
    VALUES (@id, @doubt_id, @mentor_id, @content, @created_at, @updated_at)
    ON CONFLICT(id) DO UPDATE SET
      doubt_id = excluded.doubt_id,
      mentor_id = excluded.mentor_id,
      content = excluded.content,
      created_at = excluded.created_at,
      updated_at = excluded.updated_at
  `);

  const runTransaction = db.transaction(() => {
    for (const d of doubtRows) {
      upsertDoubt.run(d);
    }
    for (const r of responseRows) {
      upsertResponse.run(r);
    }
  });

  runTransaction();

  const totalDoubts = db.prepare('SELECT count(*) AS count FROM doubts').get().count;
  const totalResponses = db.prepare('SELECT count(*) AS count FROM responses').get().count;
  db.close();

  return {
    dbPath,
    upsertedDoubts: doubtRows.length,
    upsertedResponses: responseRows.length,
    totalDoubts,
    totalResponses,
  };
}

async function main() {
  validateEntries(hinglishEntries);
  const { doubtRows, responseRows } = buildRecords(hinglishEntries);

  console.log(`Prepared ${doubtRows.length} Hinglish doubts and ${responseRows.length} mentor replies.`);

  const sbSummary = await seedSupabase(doubtRows, responseRows);
  console.log('Supabase seed complete:', sbSummary);

  const sqliteSummary = seedSqlite(doubtRows, responseRows);
  console.log('SQLite seed complete:', sqliteSummary);
}

main().catch((err) => {
  console.error('Seed script failed:', err);
  process.exit(1);
});
