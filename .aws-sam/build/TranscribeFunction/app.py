import json
import boto3
import base64
import uuid
import os
from datetime import datetime

s3_client = boto3.client('s3')
transcribe_client = boto3.client('transcribe')

AUDIO_BUCKET = os.environ.get('AUDIO_BUCKET')

import json
import boto3
import base64
import uuid
import os
from datetime import datetime

s3_client = boto3.client('s3')
transcribe_client = boto3.client('transcribe')

AUDIO_BUCKET = os.environ.get('AUDIO_BUCKET')

def lambda_handler(event, context):
    """
    Transcribe audio to text
    Expects: { "audio": "base64_encoded_audio", "language": "hi-IN" }
    """
    try:
        print(f"Received event: {json.dumps(event)}")
        print(f"AUDIO_BUCKET: {AUDIO_BUCKET}")
        
        body = json.loads(event['body'])
        audio_data = base64.b64decode(body['audio'])
        language_code = body.get('language', 'hi-IN')  # Default Hindi
        
        # Ensure language code is in correct format (e.g., hi-IN)
        if '-' not in language_code:
            language_code = language_code + '-IN'
        
        print(f"Language code: {language_code}")
        
        # Check if AUDIO_BUCKET is set
        if not AUDIO_BUCKET:
            print("ERROR: AUDIO_BUCKET environment variable not set")
            return {
                'statusCode': 500,
                'headers': {'Access-Control-Allow-Origin': '*'},
                'body': json.dumps({'error': 'AUDIO_BUCKET environment variable not set'})
            }
        
        # Upload audio to S3
        audio_key = f"audio/{uuid.uuid4()}.wav"
        s3_client.put_object(
            Bucket=AUDIO_BUCKET,
            Key=audio_key,
            Body=audio_data,
            ContentType='audio/wav'
        )
        print(f"Audio uploaded to s3://{AUDIO_BUCKET}/{audio_key}")
        
        # Start transcription job
        job_name = f"transcribe-{uuid.uuid4()}"
        transcribe_client.start_transcription_job(
            TranscriptionJobName=job_name,
            Media={'MediaFileUri': f's3://{AUDIO_BUCKET}/{audio_key}'},
            MediaFormat='wav',
            LanguageCode=language_code
        )
        print(f"Started transcription job: {job_name}")
        
        # Wait for job completion (simplified for demo)
        import time
        max_tries = 30
        while max_tries > 0:
            status = transcribe_client.get_transcription_job(
                TranscriptionJobName=job_name
            )
            print(f"Job status: {status['TranscriptionJob']['TranscriptionJobStatus']}")
            if status['TranscriptionJob']['TranscriptionJobStatus'] in ['COMPLETED', 'FAILED']:
                break
            time.sleep(2)
            max_tries -= 1
        
        if status['TranscriptionJob']['TranscriptionJobStatus'] == 'COMPLETED':
            transcript_uri = status['TranscriptionJob']['Transcript']['TranscriptFileUri']
            print(f"Transcript URI: {transcript_uri}")
            
            # Get transcript
            import urllib.request
            with urllib.request.urlopen(transcript_uri) as response:
                transcript_data = json.loads(response.read())
                text = transcript_data['results']['transcripts'][0]['transcript']
                print(f"Transcribed text: {text}")
            
            return {
                'statusCode': 200,
                'headers': {
                    'Access-Control-Allow-Origin': '*',
                    'Content-Type': 'application/json'
                },
                'body': json.dumps({
                    'text': text,
                    'language': language_code,
                    'audioKey': audio_key
                })
            }
        else:
            print(f"Transcription failed with status: {status['TranscriptionJob']['TranscriptionJobStatus']}")
            raise Exception('Transcription failed')
            
    except Exception as e:
        print(f"Error: {str(e)}")
        import traceback
        print(traceback.format_exc())
        return {
            'statusCode': 500,
            'headers': {'Access-Control-Allow-Origin': '*'},
            'body': json.dumps({'error': str(e)})
        }
