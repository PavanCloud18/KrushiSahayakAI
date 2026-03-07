// Krushi Sahayak AI - Main Application Script
const API_ENDPOINT = 'https://453t7i74b2.execute-api.us-east-1.amazonaws.com/prod';

console.log('Krushi Sahayak AI loaded!');

let mediaRecorder, audioChunks = [], isRecording = false;
let userId = localStorage.getItem('userId') || ('user_' + Math.random().toString(36).substring(2, 11));
localStorage.setItem('userId', userId);

function getLanguage() {
    return document.getElementById('language').value;
}

// Convert short language code to full code for AWS services
function getLanguageCode(lang) {
    const codeMap = {
        'hi': 'hi-IN',
        'te': 'hi-IN',  // Fallback to Hindi
        'ta': 'hi-IN',  // Fallback to Hindi
        'mr': 'hi-IN',  // Fallback to Hindi
        'gu': 'hi-IN',  // Fallback to Hindi
        'bn': 'hi-IN',  // Fallback to Hindi
        'pa': 'hi-IN',  // Fallback to Hindi
        'en': 'en-IN'
    };
    return codeMap[lang] || 'hi-IN';
}

function addMessage(text, isUser, audioUrl = null) {
    const chatMessages = document.getElementById('chatMessages');
    
    // Check if text is valid
    if (!text || typeof text !== 'string') {
        console.error('addMessage called with invalid text:', text);
        return;
    }
    
    console.log('addMessage called:', text.substring(0, 30) + '...', 'isUser:', isUser);
    
    if (!chatMessages) {
        console.error('chatMessages element not found!');
        return;
    }
    
    const messageDiv = document.createElement('div');
    messageDiv.className = `message ${isUser ? 'user-message' : 'ai-message'}`;
    
    const textDiv = document.createElement('div');
    // Strip markdown for display but keep basic formatting
    const displayText = text
        .replace(/\*\*(.*?)\*\*/g, '$1')  // Remove **bold** markers
        .replace(/\*(.*?)\*/g, '$1')       // Remove *italic* markers
        .replace(/##\s+/g, '\n')           // Convert ## to newlines
        .replace(/#\s+/g, '\n')            // Convert # to newlines
        .replace(/\n\s*\n/g, '\n\n')       // Normalize multiple newlines
        .replace(/\n/g, '<br>');           // Convert newlines to HTML line breaks
    textDiv.innerHTML = displayText;
    messageDiv.appendChild(textDiv);
    
    // Add read-aloud button for AI responses only
    if (!isUser) {
        const readAloudBtn = document.createElement('button');
        readAloudBtn.className = 'read-aloud-btn';
        readAloudBtn.textContent = '🔊';
        readAloudBtn.title = 'Read aloud';
        readAloudBtn.onclick = () => {
            console.log('Read aloud clicked for text:', text.substring(0, 30));
            // Use the cleaned display text for speech
            speakText(displayText, getLanguage());
        };
        messageDiv.appendChild(readAloudBtn);
        console.log('Read aloud button added');
    }
    
    if (audioUrl && !isUser) {
        const audio = document.createElement('audio');
        audio.controls = true;
        audio.src = audioUrl;
        messageDiv.appendChild(audio);
    }
    
    chatMessages.appendChild(messageDiv);
    chatMessages.scrollTop = chatMessages.scrollHeight;
    console.log('Message added to chat');
}

function showLoading(show) {
    const loading = document.getElementById('loadingIndicator');
    if (loading) {
        loading.style.display = show ? 'block' : 'none';
    }
}

async function toggleRecording() {
    const recordBtn = document.getElementById('recordBtn');
    
    if (!isRecording) {
        try {
            const stream = await navigator.mediaDevices.getUserMedia({ audio: true });
            mediaRecorder = new MediaRecorder(stream);
            audioChunks = [];
            
            mediaRecorder.ondataavailable = (event) => {
                audioChunks.push(event.data);
            };
            
            mediaRecorder.onstop = async () => {
                const audioBlob = new Blob(audioChunks, { type: 'audio/wav' });
                stream.getTracks().forEach(track => track.stop());
                await processAudioQuery(audioBlob);
            };
            
            mediaRecorder.start();
            isRecording = true;
            recordBtn.classList.add('recording');
            recordBtn.textContent = '🎙️';
            recordBtn.title = 'Press to start/stop recording';
        } catch (error) {
            console.error('Microphone error:', error);
            alert('Could not access microphone. Please check permissions.');
        }
    } else {
        if (mediaRecorder) {
            mediaRecorder.stop();
        }
        isRecording = false;
        recordBtn.classList.remove('recording');
        recordBtn.textContent = '🎤';
    }
}

async function processAudioQuery(audioBlob) {
    showLoading(true);
    
    try {
        const reader = new FileReader();
        reader.readAsDataURL(audioBlob);
        
        reader.onloadend = async () => {
            const base64Audio = reader.result.split(',')[1];
            
            const transcribeResponse = await fetch(`${API_ENDPOINT}/transcribe`, {
                method: 'POST',
                headers: { 'Content-Type': 'application/json' },
                body: JSON.stringify({
                    audio: base64Audio,
                    language: getLanguageCode(getLanguage())
                })
            });
            
            console.log('Transcribe response status:', transcribeResponse.status);
            
            if (!transcribeResponse.ok) {
                const errorText = await transcribeResponse.text();
                console.error('Transcribe error:', errorText);
                addMessage('Sorry, I could not understand your voice. Please try again. Error: ' + transcribeResponse.status, false);
                showLoading(false);
                return;
            }
            
            const transcribeData = await transcribeResponse.json();
            const transcribedText = transcribeData.text;
            
            console.log('Transcribe response:', transcribeData);
            
            // Check if transcribed text is valid
            if (!transcribedText || typeof transcribedText !== 'string') {
                console.error('Invalid transcribed text:', transcribedText);
                addMessage('Sorry, I could not understand your voice. Please try again.', false);
                showLoading(false);
                return;
            }
            
            addMessage(transcribedText, true);
            
            const processResponse = await fetch(`${API_ENDPOINT}/process`, {
                method: 'POST',
                headers: { 'Content-Type': 'application/json' },
                body: JSON.stringify({
                    userId: userId,
                    query: transcribedText,
                    language: getLanguage()
                })
            });
            
            console.log('Process response status:', processResponse.status);
            
            if (!processResponse.ok) {
                const errorText = await processResponse.text();
                console.error('Process error:', errorText);
                addMessage('Sorry, I could not process your query. Please try again. Error: ' + processResponse.status, false);
                showLoading(false);
                return;
            }
            
            const processResponseText = await processResponse.text();
            let processData;
            try {
                processData = JSON.parse(processResponseText);
            } catch (error) {
                console.error('Audio query JSON parse error:', error);
                console.error('Problematic response:', processResponseText.substring(0, 500));
                addMessage('Sorry, I could not process your query. Please try again.', false);
                showLoading(false);
                return;
            }
            
            const aiResponse = processData.response;
            
            // Check if AI response is valid
            if (!aiResponse || typeof aiResponse !== 'string') {
                console.error('Invalid AI response:', aiResponse);
                addMessage('Sorry, I could not generate a response. Please try again.', false);
                showLoading(false);
                return;
            }
            
            // Clean up response for display (strip markdown)
            const cleanResponse = aiResponse
                .replace(/\*\*(.*?)\*\*/g, '$1')
                .replace(/\*(.*?)\*/g, '$1')
                .replace(/##\s+/g, '\n')
                .replace(/#\s+/g, '\n')
                .replace(/\n\s*\n/g, '\n\n');
            
            addMessage(cleanResponse, false);
            
            showLoading(false);
        };
    } catch (error) {
        console.error('Error processing audio:', error);
        addMessage('Sorry, there was an error processing your request. Please try again.', false);
        showLoading(false);
    }
}

async function sendTextQuery() {
    const textInput = document.getElementById('textInput');
    const query = textInput.value.trim();
    
    if (!query) return;
    
    addMessage(query, true);
    textInput.value = '';
    
    showLoading(true);
    
    try {
        console.log('Sending query:', query);
        
        // Add timeout for mobile connections
        const controller = new AbortController();
        const timeoutId = setTimeout(() => controller.abort(), 45000); // 45 second timeout
        
        const processResponse = await fetch(`${API_ENDPOINT}/process`, {
            method: 'POST',
            headers: { 'Content-Type': 'application/json' },
            body: JSON.stringify({
                userId: userId,
                query: query,
                language: getLanguage()
            }),
            signal: controller.signal
        });
        
        clearTimeout(timeoutId);
        
        console.log('Process response status:', processResponse.status);
        
        if (!processResponse.ok) {
            const errorText = await processResponse.text();
            console.error('Process error:', errorText);
            addMessage('Sorry, I could not process your query. Please try again. Error: ' + processResponse.status, false);
            showLoading(false);
            return;
        }
        
        const responseText = await processResponse.text();
        console.log('Process response text length:', responseText.length);
        console.log('Process response first 200 chars:', responseText.substring(0, 200));
        
        let processData;
        try {
            processData = JSON.parse(responseText);
        } catch (error) {
            console.error('JSON parse error:', error);
            console.error('Problematic response:', responseText.substring(0, 500));
            addMessage('Sorry, I could not process your query. Please try again.', false);
            showLoading(false);
            return;
        }
        
        console.log('Process data:', processData);
        const aiResponse = processData.response;
        
        // Check if AI response is valid
        if (!aiResponse || typeof aiResponse !== 'string') {
            console.error('Invalid AI response:', aiResponse);
            addMessage('Sorry, I could not generate a response. Please try again.', false);
            showLoading(false);
            return;
        }
        
        // Clean up response for display (strip markdown)
        const cleanResponse = aiResponse
            .replace(/\*\*(.*?)\*\*/g, '$1')
            .replace(/\*(.*?)\*/g, '$1')
            .replace(/##\s+/g, '\n')
            .replace(/#\s+/g, '\n')
            .replace(/\n\s*\n/g, '\n\n');
        
        addMessage(cleanResponse, false);
        
        showLoading(false);
    } catch (error) {
        console.error('Error processing text:', error);
        if (error.name === 'AbortError') {
            addMessage('Request timed out. Please check your internet connection and try again.', false);
        } else {
            addMessage('Sorry, there was an error. Error: ' + error.message, false);
        }
        showLoading(false);
    }
}

// Text-to-Speech function using browser's Web Speech API
async function speakText(text, language) {
    try {
        // Check if browser supports speech synthesis
        if (!('speechSynthesis' in window)) {
            alert('Sorry, your browser does not support text-to-speech. Please try a modern browser like Chrome, Edge, or Safari.');
            return;
        }
        
        // Cancel any currently playing speech
        window.speechSynthesis.cancel();
        
        // Clean up markdown formatting for speech
        const cleanText = text
            .replace(/\*\*(.*?)\*\*/g, '$1')  // Remove **bold** markers
            .replace(/\*(.*?)\*/g, '$1')       // Remove *italic* markers
            .replace(/##\s+/g, '')             // Remove ## headers
            .replace(/#\s+/g, '')              // Remove # headers
            .replace(/\n/g, ' ')               // Replace newlines with spaces
            .replace(/\s+/g, ' ')              // Collapse multiple spaces
            .trim();
        
        console.log('Original text:', text.substring(0, 100));
        console.log('Cleaned text for speech:', cleanText.substring(0, 100));
        
        // Create speech utterance
        const utterance = new SpeechSynthesisUtterance(cleanText);
        
        // Get available voices
        const voices = window.speechSynthesis.getVoices();
        
        // Map language codes to browser voice languages
        const langMap = {
            'hi': ['hi-IN', 'hi-IN-Standard-A', 'hi-IN-Wavenet-A'],
            'te': ['te-IN', 'te-IN-Standard-A', 'te-IN-Wavenet-A'],
            'ta': ['ta-IN', 'ta-IN-Standard-A', 'ta-IN-Wavenet-A'],
            'mr': ['mr-IN', 'mr-IN-Standard-A', 'mr-IN-Wavenet-A'],
            'gu': ['gu-IN', 'gu-IN-Standard-A', 'gu-IN-Wavenet-A'],
            'bn': ['bn-IN', 'bn-IN-Standard-A', 'bn-IN-Wavenet-A'],
            'pa': ['pa-IN', 'pa-IN-Standard-A', 'pa-IN-Wavenet-A'],
            'en': ['en-IN', 'en-US']
        };
        
        const preferredLangs = langMap[language] || langMap['hi'];
        
        // Try to find a matching voice
        let selectedVoice = null;
        for (const lang of preferredLangs) {
            selectedVoice = voices.find(voice => voice.lang === lang);
            if (selectedVoice) break;
        }
        
        // If no specific language voice found, use any Indian language voice
        if (!selectedVoice) {
            selectedVoice = voices.find(voice => voice.lang.includes('IN')) || 
                           voices.find(voice => voice.lang.startsWith('en')) ||
                           voices[0];
        }
        
        // Set voice and parameters
        if (selectedVoice) {
            utterance.voice = selectedVoice;
            console.log('Using voice:', selectedVoice.name, '(', selectedVoice.lang, ')');
        }
        
        // Adjust rate and pitch for better Indian language pronunciation
        utterance.rate = 0.9;  // Slightly slower for clarity
        utterance.pitch = 1.0;
        utterance.volume = 1.0;
        
        // Event handlers
        utterance.onstart = () => {
            console.log('Speech started');
        };
        
        utterance.onend = () => {
            console.log('Speech completed');
        };
        
        utterance.onerror = (event) => {
            console.error('Speech error:', event);
            alert('Could not play audio. Please check your browser settings and try again.');
        };
        
        // Speak the text
        window.speechSynthesis.speak(utterance);
        
    } catch (error) {
        console.error('Speech synthesis error:', error);
        alert('Could not generate audio: ' + error.message);
    }
}

function getWelcomeMessage(lang) {
    const messages = {
        'hi': 'नमस्कार! कृषि सहायक में आपका स्वागत है।',
        'te': 'నమస్కారం! కృషి సహాయక్ కి స్వాగతం.',
        'ta': 'வணக்கம்! கிருஷி சஹாயக்கிற்கு வரவேற்கிறோம்.',
        'mr': 'नमस्कार! कृषी सहाय्यकमध्ये आपले स्वागत आहे।',
        'gu': 'નમસ્તે! કૃષિ સહાયકમાં આપનું સ્વાગત છે।',
        'bn': 'নমস্কার! কৃষি সহায়কে আপনাকে স্বাগতম।',
        'pa': 'ਸਤ ਸ੍ਰੀ ਅਕਾਲ! ਕ੍ਰਿਸ਼ੀ ਸਹਾਇਕ ਵਿੱਚ ਤੁਹਾਡਾ ਸੁਆਗਤ ਹੈ।',
        'en': 'Welcome to Krushi Sahayak! How can I help you today?'
    };
    return messages[lang] || messages['hi'];
}

function updateUILanguage(lang) {
    const uiText = {
        'hi': { 
            textPlaceholder: 'या यहाँ टाइप करें...', 
            sendBtn: 'भेजें',
            tagline: 'आपका डिजिटल कृषि सलाहकार',
            loading: 'प्रतीक्षा करें...'
        },
        'te': { 
            textPlaceholder: 'లేదా ఇక్కడ టైప్ చేయండి...', 
            sendBtn: 'పంపండి',
            tagline: 'మీ డిజిటల్ వ్యవసాయ సలహాదారు',
            loading: 'దయచేసి వేచి ఉండండి...'
        },
        'ta': { 
            textPlaceholder: 'அல்லது இங்கே தட்டச்சு செய்யவும்...', 
            sendBtn: 'அனுப்பு',
            tagline: 'உங்கள் டிஜிட்டல் விவசாய ஆலோசகர்',
            loading: 'தயவுசெய்து காத்திருக்கவும்...'
        },
        'mr': { 
            textPlaceholder: 'किंवा येथे टाइप करा...', 
            sendBtn: 'पाठवा',
            tagline: 'तुमचा डिजिटल कृषी सल्लागार',
            loading: 'कृपया प्रतीक्षा करा...'
        },
        'gu': { 
            textPlaceholder: 'અથવા અહીં ટાઇપ કરો...', 
            sendBtn: 'મોકલો',
            tagline: 'તમારા ડિજિટલ કૃષિ સલાહકાર',
            loading: 'કૃપા કરીને રાહ જુઓ...'
        },
        'bn': { 
            textPlaceholder: 'অথবা এখানে টাইপ করুন...', 
            sendBtn: 'পাঠান',
            tagline: 'আপনার ডিজিটাল কৃষি পরামর্শদাতা',
            loading: 'অনুগ্রহ করে অপেক্ষা করুন...'
        },
        'pa': { 
            textPlaceholder: 'ਜਾਂ ਇੱਥੇ ਟਾਈਪ ਕਰੋ...', 
            sendBtn: 'ਭੇਜੋ',
            tagline: 'ਤੁਹਾਡਾ ਡਿਜੀਟਲ ਖੇਤੀ ਸਲਾਹਕਾਰ',
            loading: 'ਕਿਰਪਾ ਕਰਕੇ ਉਡੀਕ ਕਰੋ...'
        },
        'en': { 
            textPlaceholder: 'Or type here...', 
            sendBtn: 'Send',
            tagline: 'Your Digital Agriculture Advisor',
            loading: 'Please wait...'
        }
    };
    const text = uiText[lang] || uiText['hi'];
    const textInput = document.getElementById('textInput');
    const sendBtn = document.getElementById('sendBtn');
    const tagline = document.getElementById('tagline');
    const loadingText = document.getElementById('loadingText');
    
    if (textInput) textInput.placeholder = text.textPlaceholder;
    if (sendBtn) sendBtn.textContent = text.sendBtn;
    if (tagline) tagline.textContent = text.tagline;
    if (loadingText) loadingText.textContent = text.loading;
}

document.addEventListener('DOMContentLoaded', () => {
    // Preload voices for Chrome
    if ('speechSynthesis' in window) {
        window.speechSynthesis.getVoices();
    }
    
    const recordBtn = document.getElementById('recordBtn');
    const sendBtn = document.getElementById('sendBtn');
    const textInput = document.getElementById('textInput');
    const languageSelect = document.getElementById('language');

    if (recordBtn) recordBtn.addEventListener('click', toggleRecording);
    if (sendBtn) sendBtn.addEventListener('click', sendTextQuery);
    
    if (textInput) {
        textInput.addEventListener('keypress', (e) => {
            if (e.key === 'Enter') sendTextQuery();
        });
    }
    
    if (languageSelect) {
        languageSelect.addEventListener('change', () => {
            const lang = getLanguage();
            document.getElementById('chatMessages').innerHTML = '';
            updateUILanguage(lang);
            addMessage(getWelcomeMessage(lang), false);
        });
    }
    
    updateUILanguage(getLanguage());
    addMessage(getWelcomeMessage(getLanguage()), false);
});
