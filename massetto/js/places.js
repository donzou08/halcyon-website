/* Indian places, for the demo page's Lead rule (js/lead-check.js), copied on
 * 10 Dec 2026 from the Halcyon Quote form's list (halcyon.uno, its
 * js/places.js of 9 Dec 2026): districts of every state and union territory,
 * the larger cities and towns, and older or shorter spellings; since the
 * second round of 10 Dec 2026 also every state and union territory, the
 * industrial areas and estates firms write, and the other spellings people
 * type for the big cities. Lower case, a to z only, the words of a name run
 * together ("electroniccity"). Asked for only when the details step first
 * opens, never with the page. A place missing here only means Meta is not
 * told of that request and its row says to check the city; the request
 * itself is still stored and may still book a call.
 * The owner, 9 Dec 2026: firms in Chennai can use the product too, so that
 * name is on the list. This is a script, never a page: the sweeps' rule
 * that the city stands in no page's text holds for the .html files.
 */
window.MASSETTO_PLACES = new Set([
  // Andhra Pradesh
  'srikakulam vizianagaram parvathipurammanyam allurisitharamaraju visakhapatnam vishakhapatnam vizag vizagapatam anakapalli kakinada konaseema amalapuram eastgodavari westgodavari eluru krishna ntr vijayawada bezawada guntur palnadu narasaraopet bapatla prakasam ongole nellore kurnool nandyal anantapur anantapuram ananthapuramu srisathyasai puttaparthi kadapa cuddapah annamayya rayachoti chittoor tirupati rajahmundry rajamahendravaram tenali machilipatnam bhimavaram guntakal hindupur proddatur adoni madanapalle chilakaluripet gudivada tadepalligudem kavali amaravati srikalahasti dharmavaram tadipatri kadiri tanuku palakollu',
  // Arunachal Pradesh
  'tawang westkameng eastkameng papumpare kurungkumey kraddaadi lowersubansiri uppersubansiri westsiang eastsiang siang uppersiang lowersiang dibangvalley lowerdibangvalley anjaw lohit namsai changlang tirap longding kamle pakkekessang leparada shiyomi itanagar naharlagun pasighat ziro bomdila',
  // Assam
  'baksa barpeta bongaigaon cachar charaideo chirang darrang dhemaji dhubri dibrugarh dimahasao haflong goalpara golaghat hailakandi hojai jorhat kamrup kamrupmetropolitan karbianglong diphu karimganj sribhumi kokrajhar lakhimpur northlakhimpur majuli morigaon nagaon nalbari sivasagar sibsagar sonitpur tezpur southsalmaramankachar tinsukia udalguri westkarbianglong bajali tamulpur biswanath guwahati gauhati dispur silchar',
  // Bihar
  'araria arwal aurangabad banka begusarai bhagalpur bhojpur arrah ara buxar darbhanga eastchamparan purbichamparan motihari gaya bodhgaya gopalganj jamui jehanabad kaimur bhabua katihar khagaria kishanganj lakhisarai madhepura madhubani munger monghyr muzaffarpur nalanda biharsharif nawada patna purnia purnea rohtas sasaram dehri saharsa samastipur saran chhapra sheikhpura sheohar sitamarhi siwan supaul vaishali hajipur westchamparan pashchimchamparan bettiah',
  // Chhattisgarh
  'balod balodabazar balrampur bastar jagdalpur bemetara bijapur bilaspur dantewada dhamtari durg bhilai gariaband gaurelapendramarwahi janjgir janjgirchampa champa jashpur kabirdham kawardha kanker uttarbastarkanker kondagaon korba koriya mahasamund mungeli narayanpur raigarh raipur rajnandgaon sukma surajpur surguja ambikapur khairagarh manendragarh mohla sarangarh sakti',
  // Goa
  'northgoa southgoa panaji panjim margao madgaon vasco vascodagama mapusa ponda',
  // Gujarat
  'ahmedabad amdavad amreli anand aravalli modasa banaskantha palanpur bharuch broach ankleshwar bhavnagar botad chhotaudaipur dahod dang ahwa devbhoomidwarka dwarka gandhinagar girsomnath veraval jamnagar junagadh kheda nadiad kutch kachchh bhuj gandhidham mundra mahisagar lunawada mehsana mahesana morbi narmada rajpipla navsari panchmahal godhra patan porbandar rajkot gondal jetpur sabarkantha himmatnagar surat surendranagar tapi vyara vadodara baroda valsad vapi silvassa daman diu dadranagarhaveli',
  // Haryana
  'ambala bhiwani charkhidadri faridabad fatehabad gurugram gurgaon hisar hissar hansi jhajjar bahadurgarh jind kaithal karnal kurukshetra thanesar mahendragarh narnaul nuh mewat palwal panchkula panipat rewari rohtak sirsa sonipat sonepat yamunanagar jagadhri',
  // Himachal Pradesh
  'chamba hamirpur kangra dharamshala dharamsala palampur kinnaur kullu manali lahaulspiti mandi shimla simla sirmaur nahan solan baddi una',
  // Jharkhand
  'bokaro chatra deoghar dhanbad jharia dumka eastsinghbhum purbisinghbhum jamshedpur tatanagar garhwa giridih godda gumla hazaribagh hazaribag jamtara khunti koderma latehar lohardaga pakur palamu daltonganj ramgarh ranchi sahibganj sahebganj seraikela seraikelakharsawan simdega westsinghbhum pashchimisinghbhum chaibasa phusro',
  // Karnataka
  'bagalkot ballari bellary belagavi belgaum bengaluru bangalore bengalururural bengaluruurban bidar chamarajanagar chamrajnagar chikkaballapur chikballapur chikkamagaluru chikmagalur chitradurga dakshinakannada mangaluru mangalore davanagere davangere dharwad hubli hubballi hublidharwad gadag hassan haveri kalaburagi gulbarga kodagu coorg madikeri kolar koppal mandya mysuru mysore raichur ramanagara ramanagaram shivamogga shimoga tumakuru tumkur udupi manipal uttarakannada karwar vijayapura vijayanagara hosapete hospet yadgir bhatkal sirsi gokak robertsonpet',
  // Kerala
  'alappuzha alleppey ernakulam kochi cochin aluva angamaly perumbavoor muvattupuzha idukki thodupuzha kannur cannanore thalassery tellicherry kasaragod kasargod kollam quilon kottayam changanassery kozhikode calicut malappuram manjeri tirur ponnani palakkad palghat pathanamthitta thiruvalla thiruvananthapuram trivandrum thrissur trichur guruvayur wayanad kalpetta kayamkulam',
  // Madhya Pradesh
  'agarmalwa alirajpur anuppur ashoknagar balaghat barwani betul bhind bhopal burhanpur chhatarpur chhindwara damoh datia dewas dhar dindori guna gwalior harda hoshangabad narmadapuram itarsi indore mhow pithampur jabalpur jubbulpore jhabua katni khandwa khargone mandla mandsaur morena narsinghpur neemuch niwari panna raisen rajgarh ratlam rewa sagar saugor satna maihar sehore seoni shahdol shajapur sheopur shivpuri sidhi singrauli tikamgarh ujjain umaria vidisha mauganj pandhurna',
  // Maharashtra
  'ahmednagar ahilyanagar akola amravati chhatrapatisambhajinagar beed bhandara buldhana buldana chandrapur dhule gadchiroli gondia hingoli jalgaon jalna kolhapur ichalkaranji latur mumbai bombay mumbaicity mumbaisuburban navimumbai nagpur nanded nandurbar nashik nasik malegaon dharashiv osmanabad palghar boisar parbhani pune poona pimpri chinchwad pimprichinchwad baramati lonavala raigad alibag panvel ratnagiri sangli miraj satara karad sindhudurg sawantwadi solapur sholapur thane kalyan dombivli kalyandombivli bhiwandi ulhasnagar ambernath badlapur mirabhayandar bhayandar vasai virar vasaivirar wardha washim yavatmal shirdi sangamner andheri bandra borivali kandivali malad goregaon dahisar dadar kurla ghatkopar chembur mulund vikhroli powai worli vashi nerul belapur kharghar airoli taloja',
  // Manipur
  'bishnupur chandel churachandpur imphal imphaleast imphalwest jiribam kakching kamjong kangpokpi noney pherzawl senapati tamenglong tengnoupal thoubal ukhrul',
  // Meghalaya
  'eastgarohills westgarohills southgarohills eastkhasihills westkhasihills southwestkhasihills ribhoi eastjaintiahills westjaintiahills shillong jowai tura nongpoh williamnagar baghmara nongstoin mawkyrwat',
  // Mizoram
  'aizawl champhai kolasib lawngtlai lunglei mamit saiha siaha serchhip hnahthial khawzawl saitual',
  // Nagaland
  'dimapur kohima mokokchung mon peren phek tuensang wokha zunheboto noklak chumoukedima niuland tseminyu shamator kiphire longleng',
  // Odisha
  'angul balangir bolangir balasore baleshwar bargarh bhadrak boudh cuttack deogarh dhenkanal gajapati paralakhemundi ganjam berhampur brahmapur jagatsinghpur paradip jajpur jharsuguda kalahandi bhawanipatna kandhamal phulbani kendrapara kendujhar keonjhar khordha khurda bhubaneswar bhubaneshwar koraput malkangiri mayurbhanj baripada nabarangpur nayagarh nuapada puri konark rayagada sambalpur subarnapur sonepur sundargarh rourkela',
  // Punjab
  'amritsar barnala bathinda bhatinda faridkot fatehgarhsahib fazilka abohar ferozepur firozpur gurdaspur batala hoshiarpur jalandhar jullundur kapurthala phagwara ludhiana khanna malerkotla mansa moga mohali sasnagar sahibzadaajitsinghnagar zirakpur kharar muktsar srimuktsarsahib pathankot patiala rajpura rupnagar ropar sangrur shahidbhagatsinghnagar nawanshahr tarntaran',
  // Rajasthan
  'ajmer kishangarh beawar alwar bhiwadi neemrana banswara baran barmer balotra bharatpur deeg bhilwara bikaner bundi chittorgarh chittaurgarh churu dausa dholpur dungarpur hanumangarh jaipur jaisalmer jalore jalor jhalawar jhunjhunu jhunjhunun jodhpur phalodi karauli kota nagaur didwana kuchaman pali pratapgarh rajsamand nathdwara sawaimadhopur sikar sirohi abu mountabu sriganganagar ganganagar tonk udaipur salumbar khairthal tijara kotputli behror',
  // Sikkim
  'gangtok namchi mangan gyalshing geyzing pakyong soreng',
  // Tamil Nadu
  'ariyalur chengalpattu chengalpet coimbatore kovai cuddalore dharmapuri dindigul erode kallakurichi kancheepuram kanchipuram kanyakumari nagercoil karur krishnagiri hosur madurai mayiladuthurai nagapattinam namakkal nilgiris ooty udhagamandalam coonoor perambalur pudukkottai ramanathapuram rameswaram ranipet salem sivaganga karaikudi tenkasi thanjavur tanjore kumbakonam theni thoothukudi tuticorin tiruchirappalli trichy tiruchi tirunelveli tirupathur tiruppur tirupur tiruvallur thiruvallur tiruvannamalai tiruvarur vellore ambur vaniyambadi gudiyatham viluppuram villupuram virudhunagar sivakasi rajapalayam pollachi neyveli chidambaram kodaikanal tiruttani chennai madras ambattur avadi tambaram pallavaram chromepet sriperumbudur oragadam gummidipoondi ponneri maduravoyal porur velachery guindy perungudi sholinganallur',
  // Telangana
  'adilabad bhadradrikothagudem kothagudem hanamkonda hanumakonda hyderabad secunderabad jagtial jagitial jangaon jayashankarbhupalpally bhupalpally jogulambagadwal gadwal kamareddy karimnagar khammam komarambheemasifabad asifabad mahabubabad mahabubnagar mahbubnagar mancherial medak medchal medchalmalkajgiri malkajgiri mulugu nagarkurnool nalgonda miryalaguda narayanpet nirmal nizamabad peddapalli ramagundam rajannasircilla sircilla rangareddy sangareddy siddipet suryapet vikarabad wanaparthy warangal yadadribhuvanagiri bhongir kukatpally gachibowli uppal',
  // Tripura
  'dhalai gomati khowai northtripura sepahijala southtripura unakoti westtripura agartala dharmanagar kailashahar belonia',
  // Uttar Pradesh
  'agra aligarh ambedkarnagar akbarpur amethi amroha auraiya ayodhya faizabad azamgarh baghpat bahraich ballia banda barabanki bareilly basti bhadohi bijnor budaun badaun bulandshahr khurja chandauli chitrakoot deoria etah etawah farrukhabad fatehpur firozabad gautambuddhnagar noida greaternoida ghaziabad loni modinagar ghazipur gonda gorakhpur hapur hardoi hathras jalaun orai jaunpur jhansi kannauj kanpur kanpurdehat kanpurnagar cawnpore kasganj kaushambi kushinagar padrauna lakhimpurkheri kheri lalitpur lucknow maharajganj mahoba mainpuri mathura vrindavan mau meerut mirzapur moradabad muzaffarnagar pilibhit prayagraj allahabad raebareli rampur saharanpur sambhal santkabirnagar khalilabad shahjahanpur shamli shravasti siddharthnagar sitapur sonbhadra robertsganj sultanpur unnao varanasi banaras benares kashi',
  // Uttarakhand
  'almora bageshwar chamoli champawat dehradun haridwar hardwar roorkee nainital haldwani pauri paurigarhwal kotdwar pithoragarh rudraprayag tehri tehrigarhwal udhamsinghnagar rudrapur kashipur uttarkashi rishikesh mussoorie',
  // West Bengal
  'alipurduar bankura birbhum suri coochbehar koochbehar dakshindinajpur balurghat darjeeling siliguri hooghly hugli chinsurah serampore chandannagar howrah bally jalpaiguri jhargram kalimpong kolkata calcutta malda maldah englishbazar murshidabad baharampur berhampore nadia krishnanagar kalyani northtwentyfourparganas barasat barrackpore dumdum bhatpara bidhannagar saltlake newtown paschimbardhaman asansol durgapur purbabardhaman bardhaman burdwan paschimmedinipur medinipur midnapore kharagpur purbamedinipur tamluk haldia purulia southtwentyfourparganas alipore uttardinajpur raiganj',
  // Andaman and Nicobar, Chandigarh, Delhi, Ladakh, Lakshadweep, Puducherry
  'portblair southandaman northandmiddleandaman nicobar nicobars chandigarh delhi newdelhi dilli northdelhi southdelhi eastdelhi westdelhi centraldelhi northeastdelhi northwestdelhi southwestdelhi southeastdelhi shahdara rohini janakpuri okhla saket leh kargil kavaratti puducherry pondicherry pondy karaikal mahe yanam',
  // Jammu and Kashmir
  'anantnag bandipora baramulla budgam doda ganderbal jammu kathua kishtwar kulgam kupwara poonch pulwama rajouri ramban reasi samba shopian srinagar udhampur sopore',
  // The second round (10 Dec 2026). Every state and union territory by name
  'andhrapradesh arunachalpradesh assam bihar chhattisgarh goa gujarat haryana himachalpradesh himachal jharkhand karnataka kerala madhyapradesh maharashtra manipur meghalaya mizoram nagaland odisha orissa punjab rajasthan sikkim tamilnadu telangana tripura uttarpradesh uttarakhand uttaranchal westbengal andamanandnicobarislands andamanandnicobar andamannicobar andaman dadraandnagarhaveli dadranagarhavelianddamananddiu dadranagarhavelianddamandiu damananddiu damandiu nctdelhi jammuandkashmir jammukashmir kashmir ladakh lakshadweep',
  // industrial areas and estates, and the parts of the big cities firms write
  'manesar bawal dharuhera sohna kundli barhi ballabgarh sitapura ' +
  'chakan ranjangaon talegaon talegaondabhade hinjewadi hinjawadi bhosari waluj shendra tarapur mahad roha patalganga khopoli turbhe rabale mahape butibori hingna kalmeshwar sinnar ambad satpur jejuri kurkumbh shirwal marol nalasopara ' +
  'dahej sanand halol vatva naroda kandla hazira jhagadia panoli sarigam umbergaon umargam odhav changodar kalol wankaner metoda shapar bavla becharaji vithaludyognagar anjar chhatral santej ' +
  'peenya bommasandra jigani whitefield electroniccity attibele hoskote nelamangala dobbaspet doddaballapur doddaballapura bidadi harohalli yelahanka bommanahalli koramangala malur narasapura vemagal baikampady hebbal rajajinagar jayanagar ' +
  'maraimalainagar irungattukottai padappai thirumudivakkam ennore thiruvottiyur tiruvottiyur madhavaram redhills puzhal kurichi peelamedu singanallur perundurai mettupalayam cheyyar tindivanam siruseri thoraipakkam ekkattuthangal ekkaduthangal mogappair annanagar tnagar adyar kodambakkam vadapalani saidapet egmore nungambakkam mylapore royapettah tondiarpet perambur kolathur poonamallee thiruverkadu kelambakkam ' +
  'patancheru jeedimetla balanagar cherlapally nacharam katedan shamshabad kothur bollaram pashamylaram madhapur hiteccity sricity atchutapuram gajuwaka naidupeta ' +
  'nalagarh parwanoo kalaamb pantnagar sitarganj selaqui mandideep govindpura sahibabad sikandrabad kosikalan dadri kasna panki sandila ' +
  'bawana narela mayapuri naraina wazirpur mundka patparganj badli mangolpuri kirtinagar nangloi lajpatnagar karolbagh connaughtplace pitampura derabassi mandigobindgarh gobindgarh lalru ' +
  'verna kundaim cuncolim corlim pilerne dankuni uluberia rajarhat kalinganagar choudwar adityapur kakkanad kalamassery eloor siltara urla amingaon',
  // other spellings people type for the big cities
  'banglore bangaluru bengalore kolkatta kolkota hydrabad hyderbad ahmadabad ahemdabad chenai tiruchirapalli thiruchirappalli vishakapatnam visakapatnam'
].join(' ').split(' '));
