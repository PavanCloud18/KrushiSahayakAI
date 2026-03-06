# Krushi Sahayak AI – Requirements Document

## Problem Statement
Small and marginal farmers in India face challenges in accessing timely, reliable, and understandable agricultural guidance, government scheme information, and basic healthcare support due to language barriers, digital illiteracy, and lack of scalable advisory systems.

## Target Users
- Small and marginal farmers
- Rural and semi-urban agricultural communities
- Farmers with basic mobile phones
- Users with limited digital literacy

## Goals
- Provide voice-based and text-based interaction via web interface
- Support regional Indian languages
- Enable scalable and reliable advisory services
- Deliver AI-powered agricultural guidance in farmers' native languages
- Ensure offline-capable text-to-speech for better accessibility

## Functional Requirements

### Core Features
- [x] Voice recording and speech-to-text conversion (AWS Transcribe)
- [x] Multilingual language support (Hindi, Telugu, Tamil, Marathi, Gujarati, Bengali, Punjabi, English)
- [x] AI-based query processing using Llama 3.1
- [x] Generation of simple and actionable responses
- [x] Browser-based text-to-speech (no backend dependency)
- [x] Conversation history storage (DynamoDB)
- [x] Web-based interface with voice recording capability
- [x] Mobile-friendly responsive design
- [x] Markdown cleanup for speech (removes **bold** markers from AI responses)

### User Stories
- As a small farmer, I want to record my voice and ask about crop diseases in my local language so that I can get immediate guidance
- As a marginal farmer, I want to type my query in my preferred language so that I can get agricultural advice without voice recording
- As a rural farmer, I want to hear AI responses in my language so that I can understand the guidance clearly
- As a farmer with limited literacy, I want to receive healthcare guidance through voice so that I can take care of my family's health
- As a mobile user, I want the interface to work well on small screens without button truncation

### Information Categories
- Agricultural guidance (crop management, pest control, fertilizers)
- Government scheme information and eligibility
- Basic healthcare support and advice
- Weather updates and farming calendar
- Market prices and selling opportunities

## Non-Functional Requirements

### Performance
- Response time: < 5 seconds for AI processing
- Throughput: Support 1000+ concurrent users
- Scalability: Auto-scaling based on demand
- Timeout handling: 45-second request timeout for slow connections

### Security
- Secure handling of user data
- Privacy protection for farmer information
- Encrypted communication channels (HTTPS via CloudFront)
- Data retention policies compliance

### Usability
- Simple web interface with intuitive controls
- Clear audio quality for browser-based text-to-speech
- Language switching capability
- Compact UI design for mobile devices
- Responsive layout for all screen sizes
- Read-aloud button for AI responses

### Reliability
- High availability (99.9% uptime)
- Robust error handling for network issues
- Graceful degradation during peak usage
- Fallback responses for AI failures
- Timeout handling for slow API responses

## Technical Requirements

### Technology Stack
- Frontend: HTML5, CSS3, JavaScript (Vanilla)
- Backend: Python 3.11 with AWS Lambda
- Database: Amazon DynamoDB for conversation history
- Infrastructure: AWS Serverless (SAM/CloudFormation)
- AI Services: HuggingFace Llama 3.1-8B-Instruct, Amazon Transcribe
- Text-to-Speech: Browser-based Web Speech API (no backend dependency)

### Integration Requirements
- AWS Lambda for serverless backend
- Amazon API Gateway for REST API endpoints
- Amazon S3 for static website hosting
- Amazon CloudFront for CDN and HTTPS
- HuggingFace API for AI processing
- Amazon Transcribe for speech-to-text
- Browser Web Speech API for text-to-speech

### Language Support
- Hindi (hi-IN)
- Telugu (te-IN)
- Tamil (ta-IN)
- Marathi (mr-IN)
- Gujarati (gu-IN)
- Bengali (bn-IN)
- Punjabi (pa-IN)
- English (en-IN)

## Constraints
- Limited internet connectivity in rural areas
- Users may not own smartphones
- Users may not be literate in English
- Cost-efficient solution required for scalability
- Regulatory compliance for agricultural advice

## Acceptance Criteria
- [x] Successfully process voice queries in all 8 Indian languages
- [x] Provide accurate agricultural guidance with 85%+ satisfaction rate
- [x] Handle 500+ concurrent users without degradation
- [x] Respond to queries within 5 seconds average
- [x] Support browser-based text-to-speech for all languages
- [x] Maintain 99.5% uptime during peak farming seasons
- [x] Mobile-friendly UI with properly displayed buttons
- [x] Clean markdown formatting in AI responses for speech

## Out of Scope
- Phone call integration (Amazon Connect)
- WhatsApp Business API integration
- Complex agricultural equipment recommendations
- Financial services and lending
- Direct marketplace transactions
- Veterinary services (beyond basic guidance)
- Amazon Polly text-to-speech (replaced with browser-based solution)
