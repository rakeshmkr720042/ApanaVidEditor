import type { HelpSection } from '../types'

const section: HelpSection = {
  id: 'makers',
  order: 100,
  icon: 'slides',
  title: { en: 'Make videos from photos, text and more', hi: 'फ़ोटो, टेक्स्ट और बहुत कुछ से वीडियो' },
  intro: { en: 'Turn photos, slides, a script, an article, a mind map, a quiz, data or audio into a video, or record your screen and camera.', hi: 'फ़ोटो, स्लाइड, स्क्रिप्ट, आर्टिकल, माइंड मैप, क्विज़, डेटा या ऑडियो को वीडियो बनाएँ, या स्क्रीन और कैमरा रिकॉर्ड करें।' },
  topics: [
    {
      id: 'slideshow',
      find: { tool: 'Slideshow', needs: 'nothing' },
      keywords: ['slideshow', 'photos to video', 'album', 'ken burns'],
      en: {
        title: 'Photo slideshow',
        what: 'Pick photos and they are laid out one after another as a video, with movement and transitions.',
        where: 'Empty project → Photo slideshow, or Toolbar → Slideshow',
        steps: [
          'Tap Photo slideshow (or Slideshow) and pick your photos.',
          'In the Slideshow panel set how long each photo shows, the Ken Burns movement and the Transition. Changes apply to all of them.',
          'Tap Add photos for more, and add music with Audio.',
        ],
      },
      hi: {
        title: 'फ़ोटो स्लाइडशो',
        what: 'फ़ोटो चुनें, वो एक के बाद एक वीडियो की तरह लग जाएँगी, हरकत और ट्रांज़िशन के साथ।',
        where: 'खाली प्रोजेक्ट → फ़ोटो स्लाइडशो, या टूलबार → स्लाइडशो',
        steps: [
          '"फ़ोटो स्लाइडशो" (या "स्लाइडशो") दबाकर फ़ोटो चुनें।',
          '"स्लाइडशो" पैनल में हर फ़ोटो कितनी देर दिखे, Ken Burns हरकत और ट्रांज़िशन तय करें। बदलाव सब पर लगते हैं।',
          'और फ़ोटो के लिए "फ़ोटो जोड़ें" दबाएँ, और "ऑडियो" से म्यूज़िक लगाएँ।',
        ],
      },
    },
    {
      id: 'content-to-video',
      find: { tool: 'Script to video', needs: 'nothing' },
      pro: true,
      keywords: ['script', 'pdf', 'slides', 'ppt', 'article', 'mind map', 'quiz', 'data', 'chart', 'text to video', 'audio to video', 'podcast'],
      en: {
        title: 'Content to video: slides, script, article, mind map, quiz, data, audio',
        what: 'Give the app your content and it builds the scenes, cards, voice and captions for you.',
        where: 'Empty project buttons, or the end of the main toolbar',
        steps: [
          'Slides / PDF to video: pick slides, a PDF or pictures; each becomes a scene. Add an AI voice or your own audio.',
          'Script to video: write or paste your script. Each part becomes a card or picks one of your pictures; choose a card style, AI voice or No voice, and background music.',
          'Article to video: paste an article link (or the text). Choose Key points or Full article; Local AI can shorten it.',
          'Mind map to video: write an outline or build the map; it animates branch by branch (Tree, Radial…).',
          'Quiz to video: write questions as a Quiz or Flashcards; a countdown shows before each answer.',
          'Data to video: type or paste a table; it becomes an animated chart (Bars, Columns, Line, Donut, Big numbers).',
          'Audio to video: pick a podcast or voice recording; captions are made and each chapter gets a scene from your pictures.',
          'Tap Create video. The scenes land on the timeline, ready to edit like any clip.',
        ],
      },
      hi: {
        title: 'कंटेंट से वीडियो: स्लाइड, स्क्रिप्ट, आर्टिकल, माइंड मैप, क्विज़, डेटा, ऑडियो',
        what: 'ऐप को अपना कंटेंट दें, वो सीन, कार्ड, आवाज़ और कैप्शन ख़ुद बना देगा।',
        where: 'खाली प्रोजेक्ट के बटन, या मुख्य टूलबार के अंत में',
        steps: [
          '"स्लाइड / PDF से वीडियो": स्लाइड, PDF या तस्वीरें चुनें; हर एक सीन बनती है। AI आवाज़ या अपना ऑडियो जोड़ें।',
          '"स्क्रिप्ट से वीडियो": अपनी स्क्रिप्ट लिखें या पेस्ट करें। हर हिस्सा एक कार्ड बनता है या आपकी तस्वीर लेता है; कार्ड स्टाइल, AI आवाज़ या बिना आवाज़, और बैकग्राउंड म्यूज़िक चुनें।',
          '"आर्टिकल से वीडियो": आर्टिकल का लिंक (या टेक्स्ट) पेस्ट करें। "मुख्य बिंदु" या "पूरा आर्टिकल" चुनें; लोकल AI उसे छोटा कर सकता है।',
          '"माइंड मैप से वीडियो": आउटलाइन लिखें या मैप बनाएँ; यह एक-एक शाखा करके चलता है (Tree, Radial…)।',
          '"क्विज़ से वीडियो": सवाल क्विज़ या फ़्लैशकार्ड की तरह लिखें; हर जवाब से पहले उल्टी गिनती दिखती है।',
          '"डेटा से वीडियो": टेबल लिखें या पेस्ट करें; यह चलता-फिरता चार्ट बनता है (Bars, Columns, Line, Donut, Big numbers)।',
          '"ऑडियो से वीडियो": पॉडकास्ट या आवाज़ की रिकॉर्डिंग चुनें; कैप्शन बनते हैं और हर चैप्टर को आपकी तस्वीरों से सीन मिलता है।',
          '"वीडियो बनाएँ" दबाएँ। सीन टाइमलाइन पर आ जाते हैं, किसी भी क्लिप की तरह एडिट करने के लिए तैयार।',
        ],
      },
    },
    {
      id: 'deep-dive',
      find: { tool: 'Deep Dive conversation to video', needs: 'nothing' },
      pro: true,
      keywords: ['deep dive', 'conversation', 'dialogue', 'lesson', 'teacher', 'student', 'notes to video', 'pause and predict', 'formula', 'बातचीत', 'पाठ'],
      en: {
        title: 'Deep Dive conversation to video (notes → a class talk)',
        what: 'Turns your notes, an article or a lesson file into a talk between four people: Prof. Thomas, Dr. Maria and the students Daniel and Nancy. Every line becomes a scene with the speaker\'s badge, read in their own voice. No AI needed.',
        where: 'Toolbar → Deep Dive conversation to video (or the Conversation button inside any "… to video" sheet)',
        steps: [
          'Open Deep Dive conversation to video. Keep From notes, then paste your notes or an article, open a .txt / .md file, or tap a ready lesson: Science concept, History or Maths formula. You can change the ready text before going on.',
          'How notes are read: "# Topic" is the title; "## Heading" (or a short line ending with ":") makes a student ask about it; "Term: meaning" lines are asked by a student and answered by a teacher; list points and sentences are said by the teachers; lines with = or → go on the formula board.',
          'Lines with = written one after another become one worked formula: the board fills one line at a time, and each line is read out as it appears.',
          'Pause & Predict: headings with a list, and "Term: meaning" lines, give a question card with options and a short time to think, then the answer card. Turn it off with the switch.',
          'Language: Auto picks Hindi or English from the text; you can pick it yourself.',
          'Optional: Speaking badge moves with the voice. The speaker\'s round badge pulses with their voice. It takes longer to make, so try it on a computer first.',
          'Tap Make scenes, check the list, then Create video. Every person gets their own voice from the one AI voice: Thomas deep and calm, Maria higher, Daniel quick, Nancy high and quick. The pitch changes without making the line faster or slower.',
          'Have a Deep Dive lesson file (.json) instead? Pick Lesson file (.json), open or paste it, and choose whether to include the doubt branches (extra student questions).',
        ],
        tips: [
          'Pauses follow the line: a longer line or a question gets a longer pause, so the talk sounds natural.',
          'Formulas, units and chemical formulas (like CO₂) are read out in words, and the captions keep what you wrote.',
          'Everything works offline after the AI voice is downloaded once. Without a voice, the scenes still show each line for a few seconds.',
        ],
      },
      hi: {
        title: 'Deep Dive बातचीत से वीडियो (नोट्स → क्लास की बातचीत)',
        what: 'आपके नोट्स, आर्टिकल या पाठ की फ़ाइल को चार लोगों की बातचीत बनाता है: प्रो. थॉमस, डॉ. मारिया और छात्र डैनियल व नैन्सी। हर संवाद एक सीन बनता है, बोलने वाले के नाम के बैज के साथ, उसकी अपनी आवाज़ में। AI की ज़रूरत नहीं।',
        where: 'टूलबार → Deep Dive बातचीत से वीडियो (या किसी भी "… से वीडियो" शीट में "बातचीत" बटन)',
        steps: [
          '"Deep Dive बातचीत से वीडियो" खोलें। "नोट्स से" रहने दें, फिर अपने नोट्स या आर्टिकल पेस्ट करें, .txt / .md फ़ाइल खोलें, या कोई तैयार पाठ दबाएँ: विज्ञान की बात, इतिहास या गणित का सूत्र। आगे बढ़ने से पहले तैयार टेक्स्ट बदल सकते हैं।',
          'नोट्स ऐसे पढ़े जाते हैं: "# विषय" शीर्षक बनता है; "## हेडिंग" (या ":" पर ख़त्म होने वाली छोटी लाइन) पर एक छात्र सवाल पूछता है; "शब्द: मतलब" वाली लाइन छात्र पूछता है और टीचर जवाब देते हैं; लिस्ट के पॉइंट और वाक्य टीचर बोलते हैं; = या → वाली लाइनें फ़ॉर्मूला बोर्ड पर जाती हैं।',
          '= वाली कई लाइनें एक के बाद एक लिखें तो वो एक हल किया हुआ सूत्र बनती हैं: बोर्ड पर एक-एक लाइन आती है, और हर लाइन आते ही पढ़ी जाती है।',
          'Pause & Predict: लिस्ट वाली हेडिंग और "शब्द: मतलब" लाइनों से सवाल का कार्ड बनता है, विकल्पों के साथ और सोचने का थोड़ा समय, फिर उत्तर का कार्ड। स्विच से बंद कर सकते हैं।',
          'भाषा: "अपने-आप" टेक्स्ट देखकर हिंदी या English चुनता है; आप ख़ुद भी चुन सकते हैं।',
          'चाहें तो: "बोलने वाले का बैज आवाज़ के साथ हिले"। बोलने वाले का गोल बैज उसकी आवाज़ के साथ धड़कता है। इसमें ज़्यादा समय लगता है, पहले कंप्यूटर पर आज़माएँ।',
          '"सीन बनाएँ" दबाएँ, लिस्ट देखें, फिर "वीडियो बनाएँ"। एक ही AI आवाज़ से हर किसी को अपनी आवाज़ मिलती है: थॉमस भारी और शांत, मारिया ऊँची, डैनियल तेज़, नैन्सी ऊँची और तेज़। पिच बदलती है पर लाइन तेज़ या धीमी नहीं होती।',
          'आपके पास Deep Dive पाठ की फ़ाइल (.json) है? "पाठ फ़ाइल (.json)" चुनें, खोलें या पेस्ट करें, और चुनें कि शंका-शाखाएँ (छात्रों के अतिरिक्त सवाल) जोड़नी हैं या नहीं।',
        ],
        tips: [
          'ठहराव लाइन के हिसाब से: लंबी लाइन या सवाल के बाद ज़्यादा रुकते हैं, ताकि बातचीत असली लगे।',
          'सूत्र, इकाइयाँ और केमिकल फ़ॉर्मूले (जैसे CO₂) शब्दों में पढ़े जाते हैं, और कैप्शन में वही रहता है जो आपने लिखा।',
          'AI आवाज़ एक बार डाउनलोड होने के बाद सब कुछ बिना इंटरनेट चलता है। बिना आवाज़ के भी हर लाइन कुछ सेकंड दिखती है।',
        ],
      },
    },
    {
      id: 'screen-record',
      find: { tool: 'Record screen', needs: 'nothing' },
      platforms: ['windows', 'web'],
      keywords: ['screen record', 'screen recording', 'tutorial', 'camera bubble', 'webcam', 'long recording', 'freeze', 'stuck', 'reconnect screen', 'hang'],
      en: {
        title: 'Record your screen (with camera bubble)',
        what: 'Record the full screen, a window or a browser tab, with your voice and your face in a bubble, straight into the project.',
        where: 'Toolbar → Record screen (or the empty project button)',
        steps: [
          'Tap Record screen. Choose What to record: Full screen, Window or Browser tab, and Whole screen or a Custom area.',
          'Turn on Add camera bubble for your face (● Circle or ▢ Rounded) and drag it where you want it.',
          'Tap Start recording and choose the screen. Pause / Resume any time.',
          'Tap Stop & add. The recording lands on the timeline; the bubble is its own track, so you can still move or hide it.',
        ],
        tips: [
          'Screen recording needs the Windows app or Chrome / Edge on a computer. On a phone use Record camera.',
          'Long recordings (an hour or more): the app keeps the display and computer awake while recording. If the screen picture ever gets stuck on one frame, the Windows app reconnects the same screen by itself within a few seconds and the recording goes on in the same video ("Screen picture got stuck and was reconnected" shows how often). In Chrome / Edge tap Reconnect screen and pick the same screen again.',
        ],
      },
      hi: {
        title: 'स्क्रीन रिकॉर्ड करें (कैमरा बबल के साथ)',
        what: 'पूरी स्क्रीन, कोई विंडो या ब्राउज़र टैब रिकॉर्ड करें, अपनी आवाज़ और बबल में अपने चेहरे के साथ, सीधे प्रोजेक्ट में।',
        where: 'टूलबार → स्क्रीन रिकॉर्ड (या खाली प्रोजेक्ट का बटन)',
        steps: [
          '"स्क्रीन रिकॉर्ड" दबाएँ। क्या रिकॉर्ड करना है चुनें: Full screen, Window या Browser tab, और Whole screen या Custom area।',
          'चेहरे के लिए "कैमरा बबल जोड़ें" चालू करें (● गोल या ▢ गोल कोने) और उसे जहाँ चाहें खींचें।',
          '"रिकॉर्डिंग शुरू करें" दबाकर स्क्रीन चुनें। कभी भी रोकें / जारी रखें।',
          '"रोकें और जोड़ें" दबाएँ। रिकॉर्डिंग टाइमलाइन पर आ जाएगी; बबल अपना अलग ट्रैक है, बाद में भी हिला या छिपा सकते हैं।',
        ],
        tips: [
          'स्क्रीन रिकॉर्डिंग Windows ऐप या कंप्यूटर पर Chrome / Edge में चलती है। फ़ोन पर "कैमरा रिकॉर्ड" इस्तेमाल करें।',
          'लंबी रिकॉर्डिंग (एक घंटा या ज़्यादा): रिकॉर्डिंग के दौरान ऐप स्क्रीन और कंप्यूटर को सोने नहीं देता। अगर कभी स्क्रीन की तस्वीर एक फ़्रेम पर अटक जाए, तो Windows ऐप कुछ सेकंड में अपने-आप वही स्क्रीन फिर से जोड़ देता है और रिकॉर्डिंग उसी वीडियो में चलती रहती है ("स्क्रीन की तस्वीर अटकी थी, फिर से जोड़ी गई" बताता है कितनी बार)। Chrome / Edge में "स्क्रीन फिर से जोड़ें" दबाकर वही स्क्रीन दोबारा चुनें।',
        ],
      },
    },
    {
      id: 'camera-record',
      find: { tool: 'Record camera', needs: 'nothing' },
      keywords: ['camera', 'selfie', 'record video', 'webcam'],
      en: {
        title: 'Record with the camera',
        what: 'Film yourself with the phone or computer camera, straight into the project.',
        where: 'Toolbar → Record camera',
        steps: [
          'Tap Record camera and allow the camera and microphone.',
          'Tap Open camera; Switch camera flips between front and back.',
          'Start recording, Pause / Resume, then Stop & add.',
        ],
      },
      hi: {
        title: 'कैमरे से रिकॉर्ड करें',
        what: 'फ़ोन या कंप्यूटर के कैमरे से ख़ुद को शूट करें, सीधे प्रोजेक्ट में।',
        where: 'टूलबार → कैमरा रिकॉर्ड',
        steps: ['"कैमरा रिकॉर्ड" दबाएँ और कैमरा व माइक्रोफ़ोन की अनुमति दें।', '"कैमरा खोलें" दबाएँ; "कैमरा बदलें" आगे-पीछे का कैमरा बदलता है।', 'रिकॉर्डिंग शुरू करें, रोकें / जारी रखें, फिर "रोकें और जोड़ें"।'],
      },
    },
  ],
}

export default section
