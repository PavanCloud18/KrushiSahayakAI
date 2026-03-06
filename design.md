# Krushi Sahayak AI – Design Document

## Solution Overview
Krushi Sahayak AI is a voice-first, multilingual AI assistant designed to provide Indian farmers with instant access to agricultural advisories, government schemes, weather-based recommendations, and basic healthcare guidance through a web-based interface with voice recording capability.

## High-Level Architecture
- **Amazon CloudFront**: CDN for static website with HTTPS support
- **Amazon S3**: Static website hosting for frontend
- **Amazon API Gateway**: REST API endpoints for backend services
- **AWS Lambda**: Serverless backend functions for AI processing
- **Amazon Transcribe**: Speech-to-text conversion
- **HuggingFace API**: Llama 3.1-8B-Instruct for AI processing
- **Browser Web Speech API**: Text-to-speech (no backend dependency)
- **Amazon CloudWatch**: System monitoring and logging

## System Architecture Diagram
```
┌─────────────┐
│   Farmer    │
│  (Browser)  │
└──────┬──────┘
       │
       ▼
┌─────────────────────────────────────────────────────────────┐
│                    Amazon CloudFront                         │
│              (HTTPS CDN - Free Tier)                        │
└────────────────────┬────────────────────────────────────────┘
                     │
                     ▼
┌─────────────────────────────────────────────────────────────┐
│                    Amazon S3                                 │
│              (Static Website Hosting)                       │
│  - index.html                                                │
│  - styles.css                                                │
│  - script.js                                                 │
└────────────────────┬────────────────────────────────────────┘
                     │
       ┌─────────────┼─────────────┐
       │             │             │
       ▼             ▼             ▼
┌─────────────┐ ┌─────────────┐ ┌─────────────┐
│   /process  │ │ /transcribe │ │   Browser   │
│   (Lambda)  │ │   (Lambda)  │ │  TTS API    │
└──────┬──────┘ └──────┬──────┘ └─────────────┘
       │               │
       │               ▼
       │        ┌─────────────┐
       │        │  DynamoDB   │
       │        │ (History)   │
       │        └─────────────┘
       │               │
       ▼               ▼
┌─────────────────────────────────────────────────────────────┐
│                    HuggingFace API                           │
│              (Llama 3.1-8B-Instruct)                        │
└─────────────────────────────────────────────────────────────┘
```

## System Components

### Frontend Layer
- **HTML5/CSS3/JavaScript**: Responsive web interface
- **Voice Recording**: MediaRecorder API for browser audio capture
- **Language Switching**: Dynamic UI updates for 8 Indian languages
- **Read-Aloud Feature**: Browser Web Speech API (no backend dependency)
- **Responsive Design**: Mobile-friendly compact layout
- **Markdown Cleanup**: Removes **bold** markers from AI responses for speech

### Backend Services (AWS Lambda)

#### Process Query Function
- **Purpose**: Main AI processing endpoint
- **Technology**: Python 3.11
- **AI Model**: HuggingFace Llama 3.1-8B-Instruct
- **Features**:
  - Language-specific system prompts
  - Conversation history storage
  - Fallback responses for AI failures
  - Response length limiting (2000 chars max)
  - Timeout handling (40 seconds)

#### Transcribe Function
- **Purpose**: Speech-to-text conversion
- **Technology**: Python 3.11
- **Service**: Amazon Transcribe
- **Features**:
  - Base64 audio input
  - S3 audio storage
  - Language code support (hi-IN, te-IN, etc.)
  - Timeout handling (30 retries * 2 seconds)

### Data Layer
- **Amazon DynamoDB**: User conversations with userId/timestamp composite key
- **Language Codes**: hi-IN, te-IN, ta-IN, mr-IN, gu-IN, bn-IN, pa-IN, en-IN

### Infrastructure
- **API Gateway**: REST API with CORS enabled
- **CloudFront**: CDN distribution for HTTPS access
- **IAM Roles**: Least privilege access for Lambda functions
- **Environment Variables**: API keys and configuration

## Interaction Flow
1. User opens web interface via CloudFront (HTTPS)
2. User selects preferred language from dropdown
3. User records voice or types query
4. Frontend sends request to appropriate Lambda function
5. Transcribe function converts audio to text (if voice)
6. Process Query function sends to HuggingFace AI
7. AI response generated and stored in DynamoDB
8. Browser Web Speech API converts response to speech
9. Response delivered to user via UI with read-aloud button

## Data Models

### Conversation Record (DynamoDB)
```json
{
  "userId": "string",
  "timestamp": "number",
  "query": "string",
  "response": "string",
  "language": "string"
}
```

### Audio Storage (S3)
```
audio/{uuid}.wav          - User voice recordings (for Transcribe)
```

## Design Principles
- **Voice-first and inclusive design**: Optimized for users with limited literacy
- **Minimal user effort**: Simple conversation flow with natural language
- **Language and cultural sensitivity**: Localized content and regional dialects
- **Scalable serverless architecture**: Auto-scaling based on demand
- **Cost-efficient cloud usage**: Pay-as-you-go model for sustainability
- **HTTPS-first**: CloudFront distribution for secure access
- **Compact UI**: Mobile-friendly design for rural users
- **Browser-based TTS**: No backend dependency for text-to-speech

## Security Design

### Data Protection
- Voice data encrypted in transit (HTTPS via CloudFront)
- Personal information stored securely in DynamoDB
- API keys stored as environment variables
- S3 presigned URLs for temporary audio access
- Compliance with Indian data protection regulations

### Privacy Considerations
- Minimal data collection approach
- User ID generated anonymously
- Conversation history stored with timestamps
- Regular data purging policies
- Transparent data usage policies

## Performance Considerations

### Optimization Strategies
- Serverless Lambda functions for auto-scaling
- DynamoDB on-demand capacity for variable load
- CloudFront caching for static assets
- Efficient speech processing pipelines
- Language-specific AI prompts for faster processing
- 45-second request timeout for slow connections

### Monitoring
- Real-time performance metrics via CloudWatch
- API Gateway request logging
- Lambda function error tracking
- User experience monitoring

## Deployment Architecture

### Infrastructure (AWS SAM)
- **Primary Region**: us-east-1 (N. Virginia)
- **Frontend**: S3 + CloudFront (Free Tier eligible)
- **Backend**: Lambda functions (Free Tier eligible)
- **Database**: DynamoDB (Pay-per-request)
- **CDN**: CloudFront distribution

### Services Used
- **AWS Lambda**: 2 functions (process, transcribe)
- **API Gateway**: REST API with CORS
- **DynamoDB**: Conversation history table
- **S3**: Website bucket + Audio bucket
- **CloudFront**: HTTPS distribution

### Integration Points
- HuggingFace API for AI processing
- Amazon Transcribe for speech-to-text
- Browser Web Speech API for text-to-speech

## Risk Assessment

### Technical Risks
- **Network connectivity issues**: Mitigation through efficient API calls and error handling
- **AI model availability**: Fallback responses for HuggingFace API failures
- **Scalability during peak seasons**: Lambda auto-scaling and DynamoDB on-demand

### Business Risks
- **Regulatory compliance**: Regular legal review and compliance audits
- **Data privacy concerns**: Transparent policies and minimal data collection
- **User adoption**: Community outreach and local language support

## Future Enhancements
- Integration with IoT-based soil and weather sensors
- Livestock and fisheries advisory modules
- Personalized recommendations using historical data
- Offline support through SMS-based summaries
- Integration with government direct benefit transfer systems
- Community forums for peer-to-peer farmer support
- Phone call integration via Amazon Connect
- WhatsApp Business API integration