# import torch
# from transformers import DistilBertTokenizer
# from sklearn.preprocessing import LabelEncoder
# import joblib

# # Load the saved model and tokenizer
# device = torch.device('cuda' if torch.cuda.is_available() else 'cpu')
# model_path = './university_chatbot_model'
# tokenizer = DistilBertTokenizer.from_pretrained(model_path)
# model = torch.load(f'{model_path}/pytorch_model.bin')
# model.to(device)
# model.eval()

# # Load the label encoder
# label_encoder = joblib.load(f'{model_path}/label_encoder.joblib')

# def predict(query):
#     with torch.no_grad():
#         inputs = tokenizer.encode_plus(
#             query,
#             add_special_tokens=True,
#             max_length=128,
#             return_token_type_ids=False,
#             padding='max_length',
#             truncation=True,
#             return_attention_mask=True,
#             return_tensors='pt'
#         )

#         input_ids = inputs['input_ids'].to(device)
#         attention_mask = inputs['attention_mask'].to(device)

#         outputs = model(input_ids, attention_mask=attention_mask)
#         _, predicted = torch.max(outputs.logits, 1)
        
#         # Decode the predicted label
#         predicted_label = label_encoder.inverse_transform([predicted.item()])[0]
#         return predicted_label

# # Test Queries
# test_queries = [
#     "What programs are available?",
#     "What are the admission criteria?",
#     "How can I apply?",
#     "Tell me about computer science programs",
#     "What are the requirements for software engineering?"
# ]

# print("Model Prediction Tests:")
# for query in test_queries:
#     print(f"\nQuery: {query}")
#     response = predict(query)
#     print(f"Response: {response}")



# In your main script
import sys
import os

# Add the current directory to Python path
sys.path.append(os.path.dirname(os.path.abspath(__file__)))

# Import the chatbot and data
from chatbot import UniversityRecommendationChatbot, data

def main():
    try:
        # Initialize chatbot with data
        chatbot = UniversityRecommendationChatbot(data)
        
        # Start interactive chat
        chatbot.interactive_chat()
    
    except Exception as e:
        print(f"An error occurred: {e}")
        print("Please check the following:")
        print("1. Ensure all dependencies are installed")
        print("2. Verify the data structure in chatbot.py")
        print("3. Check for any import or initialization issues")

if __name__ == '__main__':
    main()