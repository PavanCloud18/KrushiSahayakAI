# Krushi Sahayak AI - कृषि सहायक

A voice-based agricultural assistant powered by AI, designed to help Indian farmers with practical farming advice in their native languages.

## Features

- **Multi-Language Support**: Hindi, Telugu, Tamil, Marathi, Gujarati, Bengali, Punjabi, and English
- **Voice Input & Output**: Speak your questions and listen to responses using browser-based TTS
- **Text Input**: Type your questions for quick responses
- **Real-time AI Responses**: Powered by HuggingFace's Llama 3.1 model
- **Mobile-Friendly**: Fully responsive design optimized for mobile devices
- **Conversation History**: Stores conversations in DynamoDB for future reference

## Tech Stack

**Frontend:**
- HTML5, CSS3, JavaScript
- Web Speech API for text-to-speech
- Responsive design for mobile and desktop

**Backend:**
- AWS Lambda (Python 3.11)
- AWS API Gateway
- AWS DynamoDB for conversation storage
- AWS S3 for audio storage
- AWS Transcribe for speech-to-text
- HuggingFace API for AI responses

**Infrastructure:**
- AWS SAM (Serverless Application Model)
- CloudFront CDN for static content delivery

## Getting Started

### Prerequisites
- AWS Account with appropriate permissions
- AWS CLI configured
- SAM CLI installed
- HuggingFace API key

### Deployment

1. **Update HuggingFace API Key**
   ```bash
   # Edit template.yaml and set your HuggingFace token
   HUGGINGFACE_API_KEY: "your_token_here"
   ```

2. **Deploy Backend**
   ```bash
   sam build
   sam deploy --guided
   ```

3. **Upload Frontend to S3**
   ```bash
   aws s3 sync frontend s3://krushi-sahayak-web-{ACCOUNT_ID}/
   ```

4. **Invalidate CloudFront Cache**
   ```bash
   aws cloudfront create-invalidation --distribution-id {DISTRIBUTION_ID} --paths "/*"
   ```

## Usage

1. Select your preferred language from the dropdown
2. Either:
   - Click the 🎤 button and speak your question
   - Type your question in the text box
3. Listen to the AI response or read it on screen
4. Click 🔊 to hear the response read aloud

## Project Structure

```
.
├── frontend/
│   ├── index.html       # Main HTML
│   ├── script.js        # Frontend logic
│   └── styles.css       # Responsive styling
├── backend/
│   ├── transcribe/      # Audio transcription Lambda
│   └── process_query/   # AI response generation Lambda
├── template.yaml        # AWS SAM infrastructure
└── README.md           # This file
```

## Key Features Implemented

- ✅ Multi-language support with language-specific prompts
- ✅ Voice recording with automatic transcription
- ✅ AI-powered responses in user's language
- ✅ Text-to-speech for responses
- ✅ Mobile-optimized UI with recording indicator
- ✅ Conversation history storage
- ✅ Error handling and fallback responses
- ✅ CloudFront CDN for fast content delivery

## Notes

- The `template.yaml` file contains sensitive API keys and is excluded from version control
- Frontend files are cached via CloudFront; invalidate cache after updates
- Responses are limited to 2000 characters for mobile display
- Backend timeout is set to 40 seconds for API calls

## Author

B Pavan Kalyan

## License

MIT License - AI For Bharat 2026
