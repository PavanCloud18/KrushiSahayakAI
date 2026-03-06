import json
import boto3
import os
import time
import requests

# Initialize AWS services
dynamodb = boto3.resource('dynamodb')
table_name = os.environ.get('CONVERSATION_TABLE', 'krushi-sahayak-conversations')
table = dynamodb.Table(table_name)

# HuggingFace API configuration
HF_API_KEY = os.environ.get('HUGGINGFACE_API_KEY', '')
HF_API_URL = "https://router.huggingface.co/v1/chat/completions"

def get_ai_response(query, language):
    """
    Get AI response using HuggingFace Chat Completions API
    """
    # Language-specific system prompts
    system_prompts = {
        'hi': 'आप एक कृषि सलाहकार हैं जो भारतीय किसानों की मदद करते हैं। सरल हिंदी में जवाब दें।',
        'te': 'మీరు భారతీయ రైతులకు సహాయం చేసే వ్యవసాయ సలహాదారు. సరళమైన తెలుగులో సమాధానం ఇవ్వండి।',
        'ta': 'நீங்கள் இந்திய விவசாயிகளுக்கு உதவும் ஒரு விவசாய ஆலோசகர். எளிய தமிழில் பதிலளிக்கவும்.',
        'mr': 'तुम्ही भारतीय शेतकऱ्यांना मदत करणारे कृषी सल्लागार आहात। सोप्या मराठीत उत्तर द्या।',
        'gu': 'તમે ભારતીય ખેડૂતોને મદદ કરતા કૃષિ સલાહકાર છો। સરળ ગુજરાતીમાં જવાબ આપો।',
        'bn': 'আপনি একজন কৃষি পরামর্শদাতা যিনি ভারতীয় কৃষকদের সাহায্য করেন। সহজ বাংলায় উত্তর দিন।',
        'pa': 'ਤੁਸੀਂ ਇੱਕ ਖੇਤੀਬਾੜੀ ਸਲਾਹਕਾਰ ਹੋ ਜੋ ਭਾਰਤੀ ਕਿਸਾਨਾਂ ਦੀ ਮਦਦ ਕਰਦੇ ਹੋ। ਸਰਲ ਪੰਜਾਬੀ ਵਿੱਚ ਜਵਾਬ ਦਿਓ।',
        'en': 'You are an agricultural advisor helping Indian farmers. Provide practical advice in simple English.'
    }
    
    system_prompt = system_prompts.get(language, system_prompts['hi'])
    
    headers = {
        "Authorization": f"Bearer {HF_API_KEY}",
        "Content-Type": "application/json"
    }
    
    payload = {
        "model": "meta-llama/Llama-3.1-8B-Instruct",
        "messages": [
            {
                "role": "system",
                "content": system_prompt
            },
            {
                "role": "user",
                "content": query
            }
        ],
        "max_tokens": 500,
        "temperature": 0.7,
        "top_p": 0.9
    }
    
    try:
        # First try with timeout
        response = requests.post(HF_API_URL, headers=headers, json=payload, timeout=40)
        
        if response.status_code == 503:
            # Model is loading, wait and retry once
            time.sleep(3)
            response = requests.post(HF_API_URL, headers=headers, json=payload, timeout=40)
        
        response.raise_for_status()
        
        # Debug: Log raw response for troubleshooting
        raw_response_text = response.text
        print(f"Raw API response length: {len(raw_response_text)}")
        print(f"Raw API response first 500 chars: {raw_response_text[:500]}")
        
        try:
            result = response.json()
        except json.JSONDecodeError as e:
            print(f"JSON decode error: {e}")
            print(f"Problematic response text: {raw_response_text[:200]}")
            # Try to extract response from raw text if JSON parsing fails
            if '"content":"' in raw_response_text:
                start = raw_response_text.find('"content":"') + 11
                end = raw_response_text.find('"', start)
                if start > 10 and end > start:
                    ai_response = raw_response_text[start:end]
                    # Clean up escaped characters
                    ai_response = ai_response.replace('\\n', '\n').replace('\\"', '"').replace('\\\\', '\\')
                    return ai_response
        
        # Extract the assistant's message
        if 'choices' in result and len(result['choices']) > 0:
            ai_response = result['choices'][0]['message']['content']
            print(f"Extracted AI response length: {len(ai_response)}")
            print(f"Extracted AI response first 200 chars: {ai_response[:200]}")
            
            # Clean up any problematic characters
            # Replace problematic characters that might break JSON
            ai_response = ai_response.replace('\u0000', '')  # Remove null characters
            ai_response = ai_response.replace('\r', '')      # Remove carriage returns
            
            # Ensure response is not too long for mobile display
            if len(ai_response) > 2000:
                ai_response = ai_response[:2000] + "..."
            return ai_response
        else:
            print(f"No choices in result: {result}")
            return 'Sorry, I could not generate a response.'
            
    except requests.exceptions.Timeout:
        print("HuggingFace API timeout")
        return "The response is taking too long. Please try a shorter question or try again later."
    except requests.exceptions.RequestException as e:
        print(f"HuggingFace API Request Error: {str(e)}")
        # Fallback response
        fallback_responses = {
            'hi': 'मुझे खेद है, मैं अभी आपकी मदद नहीं कर सकता। कृपया बाद में पुनः प्रयास करें।',
            'te': 'క్షమించండి, నేను ప్రస్తుతం మీకు సహాయం చేయలేను. దయచేసి తర్వాత మళ్లీ ప్రయత్నించండి।',
            'ta': 'மன்னிக்கவும், நான் இப்போது உங்களுக்கு உதவ முடியாது. பிறகு முயற்சிக்கவும்.',
            'mr': 'माफ करा, मी सध्या तुम्हाला मदत करू शकत नाही। कृपया नंतर पुन्हा प्रयत्न करा।',
            'gu': 'માફ કરશો, હું હમણાં તમને મદદ કરી શકતો નથી. કૃપા કરીને પછીથી ફરી પ્રયાસ કરો।',
            'bn': 'দুঃখিত, আমি এখন আপনাকে সাহায্য করতে পারছি না। পরে আবার চেষ্টা করুন।',
            'pa': 'ਮਾਫ਼ ਕਰਨਾ, ਮੈਂ ਹੁਣ ਤੁਹਾਡੀ ਮਦਦ ਨਹੀਂ ਕਰ ਸਕਦਾ। ਕਿਰਪਾ ਕਰਕੇ ਬਾਅਦ ਵਿੱਚ ਦੁਬਾਰਾ ਕੋਸ਼ਿਸ਼ ਕਰੋ।',
            'en': 'Sorry, I cannot help you right now. Please try again later.'
        }
        return fallback_responses.get(language, fallback_responses['hi'])
    except Exception as e:
        print(f"HuggingFace API Error: {str(e)}")
        return "An unexpected error occurred. Please try again."

def lambda_handler(event, context):
    """
    Process user query and generate AI response
    """
    try:
        # Parse request body
        body = json.loads(event.get('body', '{}'))
        user_id = body.get('userId')
        query = body.get('query')
        language = body.get('language', 'hi')
        
        if not user_id or not query:
            return {
                'statusCode': 400,
                'headers': {
                    'Content-Type': 'application/json',
                    'Access-Control-Allow-Origin': '*',
                    'Access-Control-Allow-Headers': 'Content-Type',
                    'Access-Control-Allow-Methods': 'POST,OPTIONS'
                },
                'body': json.dumps({'error': 'userId and query are required'})
            }
        
        # Get AI response
        ai_response = get_ai_response(query, language)
        
        # Save conversation to DynamoDB
        timestamp = int(time.time() * 1000)
        table.put_item(
            Item={
                'userId': user_id,
                'timestamp': timestamp,
                'query': query,
                'response': ai_response,
                'language': language
            }
        )
        
        # Ensure the response is properly encoded for JSON
        response_data = {
            'response': ai_response,
            'timestamp': timestamp
        }
        
        # Debug: Log what we're about to send
        print(f"Response data to send: {str(response_data)[:200]}")
        
        return {
            'statusCode': 200,
            'headers': {
                'Content-Type': 'application/json; charset=utf-8',
                'Access-Control-Allow-Origin': '*',
                'Access-Control-Allow-Headers': 'Content-Type',
                'Access-Control-Allow-Methods': 'POST,OPTIONS'
            },
            'body': json.dumps(response_data, ensure_ascii=False)
        }
        
    except Exception as e:
        print(f"Error processing query: {str(e)}")
        return {
            'statusCode': 500,
            'headers': {
                'Content-Type': 'application/json',
                'Access-Control-Allow-Origin': '*',
                'Access-Control-Allow-Headers': 'Content-Type',
                'Access-Control-Allow-Methods': 'POST,OPTIONS'
            },
            'body': json.dumps({'error': str(e)})
        }
