import json
import boto3
import os
import time

# Initialize AWS services
dynamodb = boto3.resource('dynamodb')
table_name = os.environ.get('CONVERSATION_TABLE', 'krushi-sahayak-conversations')
table = dynamodb.Table(table_name)

def get_ai_response(query, language):
    """
    Simple rule-based agricultural responses for demo
    """
    query_lower = query.lower()
    
    # Agricultural knowledge base
    responses = {
        'hi': {
            'cotton': 'कपास की फसल के लिए: नियमित रूप से खेत की निगरानी करें। सफेद मक्खी और गुलाबी सुंडी से बचाव के लिए नीम का तेल या कार्बेंडाजिम का छिड़काव करें। उचित सिंचाई और जल निकासी बनाए रखें।',
            'disease': 'फसल रोग के लिए: पहले रोग की पहचान करें। फफूंदनाशक दवाओं का उपयोग करें। संक्रमित पौधों को हटा दें। फसल चक्र अपनाएं।',
            'fertilizer': 'उर्वरक के लिए: मिट्टी परीक्षण कराएं। नाइट्रोजन, फास्फोरस और पोटाश का संतुलित उपयोग करें। जैविक खाद का प्रयोग करें।',
            'weather': 'मौसम के अनुसार खेती: बारिश से पहले जल निकासी की व्यवस्था करें। सूखे में सिंचाई बढ़ाएं। मौसम पूर्वानुमान देखते रहें।',
            'default': 'कृषि सलाह: नियमित खेत निरीक्षण करें, उचित सिंचाई करें, और स्थानीय कृषि विभाग से संपर्क करें। अधिक जानकारी के लिए किसान कॉल सेंटर 1800-180-1551 पर कॉल करें।'
        },
        'te': {
            'cotton': 'పత్తి పంటకు: క్రమం తప్పకుండా పొలాన్ని పర్యవేక్షించండి. తెల్ల ఈగ మరియు గులాబీ పురుగుల నుండి రక్షణ కోసం నీమ్ నూనె లేదా కార్బెండాజిమ్ స్ప్రే చేయండి.',
            'disease': 'పంట వ్యాధికి: మొదట వ్యాధిని గుర్తించండి. శిలీంద్ర నాశక మందులు ఉపయోగించండి. సోకిన మొక్కలను తొలగించండి.',
            'fertilizer': 'ఎరువుల కోసం: మట్టి పరీక్ష చేయించుకోండి. నత్రజని, భాస్వరం మరియు పొటాష్ సమతుల్యంగా ఉపయోగించండి.',
            'weather': 'వాతావరణం ప్రకారం వ్యవసాయం: వర్షానికి ముందు నీటి నిష్కాసన ఏర్పాటు చేయండి. కరువులో నీటిపారుదల పెంచండి.',
            'default': 'వ్యవసాయ సలహా: క్రమం తప్పకుండా పొలాన్ని తనిఖీ చేయండి, సరైన నీటిపారుదల చేయండి. మరింత సమాచారం కోసం కిసాన్ కాల్ సెంటర్ 1800-180-1551కి కాల్ చేయండి।'
        },
        'en': {
            'cotton': 'For cotton crop: Monitor fields regularly. Spray neem oil or carbendazim for whitefly and pink bollworm protection. Maintain proper irrigation.',
            'disease': 'For crop disease: First identify the disease. Use fungicides. Remove infected plants. Practice crop rotation.',
            'fertilizer': 'For fertilizers: Get soil tested. Use balanced NPK. Apply organic manure.',
            'weather': 'Weather-based farming: Arrange drainage before rains. Increase irrigation during drought. Check weather forecasts.',
            'default': 'Agricultural advice: Inspect fields regularly, maintain proper irrigation, and contact local agriculture department. For more info, call Kisan Call Center 1800-180-1551.'
        }
    }
    
    lang_responses = responses.get(language, responses['hi'])
    
    # Match keywords
    if 'cotton' in query_lower or 'कपास' in query_lower or 'పత్తి' in query_lower:
        return lang_responses.get('cotton', lang_responses['default'])
    elif 'disease' in query_lower or 'रोग' in query_lower or 'వ్యాధి' in query_lower or 'बीमारी' in query_lower:
        return lang_responses.get('disease', lang_responses['default'])
    elif 'fertilizer' in query_lower or 'उर्वरक' in query_lower or 'ఎరువు' in query_lower or 'खाद' in query_lower:
        return lang_responses.get('fertilizer', lang_responses['default'])
    elif 'weather' in query_lower or 'मौसम' in query_lower or 'వాతావరణం' in query_lower:
        return lang_responses.get('weather', lang_responses['default'])
    else:
        return lang_responses['default']

def lambda_handler(event, context):
    """
    Process user query and generate AI response
    """
    try:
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
        
        return {
            'statusCode': 200,
            'headers': {
                'Content-Type': 'application/json',
                'Access-Control-Allow-Origin': '*',
                'Access-Control-Allow-Headers': 'Content-Type',
                'Access-Control-Allow-Methods': 'POST,OPTIONS'
            },
            'body': json.dumps({
                'response': ai_response,
                'timestamp': timestamp
            })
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
