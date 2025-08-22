import os
import sys
import numpy as np
import torch
from torch.utils.data import Dataset, DataLoader
from transformers import BertTokenizer, BertForSequenceClassification, AdamW
from sklearn.model_selection import train_test_split
from sklearn.preprocessing import LabelEncoder
import joblib

# Add current directory to Python path
sys.path.append(os.path.dirname(os.path.abspath(__file__)))

# Import from chatbot module
from chatbot import data

class UniversityRecommendationDataset(Dataset):
    def __init__(self, texts, labels, tokenizer, max_len=512):
        self.texts = texts
        self.labels = labels
        self.tokenizer = tokenizer
        self.max_len = max_len
    
    def __len__(self):
        return len(self.texts)
    
    def __getitem__(self, idx):
        text = str(self.texts[idx])
        inputs = self.tokenizer.encode_plus(
            text,
            add_special_tokens=True,
            max_length=self.max_len,
            padding='max_length',
            truncation=True,
            return_tensors='pt'
        )
        
        return {
            'input_ids': inputs['input_ids'].flatten(),
            'attention_mask': inputs['attention_mask'].flatten(),
            'labels': torch.tensor(self.labels[idx], dtype=torch.long)
        }

class UniversityModelTrainer:
    def __init__(self, data_source):
        # GPU check
        self.device = torch.device('cuda' if torch.cuda.is_available() else 'cpu')
        print(f"Using device: {self.device}")
        
        # Prepare data
        self.prepare_training_data(data_source)
        
        # Initialize tokenizer and model
        self.tokenizer = BertTokenizer.from_pretrained('bert-base-uncased')
        self.model = BertForSequenceClassification.from_pretrained(
            'bert-base-uncased', 
            num_labels=len(self.label_encoder.classes_)
        ).to(self.device)
    
    def prepare_training_data(self, data_source):
        """
        Prepare training data from university and career information
        """
        # Create synthetic training data
        texts = []
        labels = []
        
        # Extract texts and labels from universities and career paths
        for uni in data_source.get('universities', []):
            for program in uni.get('programs', []):
                texts.append(f"I want to study {program}")
                labels.append(program)
        
        for career_field, details in data_source.get('career_paths', {}).items():
            for job in details.get('potential_jobs', []):
                texts.append(f"I'm interested in becoming a {job}")
                labels.append(career_field)
        
        # Additional synthetic data generation
        synthetic_texts = [
            "I love solving complex problems",
            "I want to create innovative technology",
            "I'm passionate about protecting digital systems",
            "I enjoy analyzing data and finding insights",
            "I want to design user-friendly applications"
        ]
        synthetic_labels = [
            "Software Development & Engineering",
            "Artificial Intelligence & Machine Learning",
            "Cybersecurity & Ethical Hacking",
            "Data Science & Analytics",
            "UI/UX Design & Web Development"
        ]
        
        texts.extend(synthetic_texts)
        labels.extend(synthetic_labels)
        
        # Encode labels
        self.label_encoder = LabelEncoder()
        encoded_labels = self.label_encoder.fit_transform(labels)
        
        # Split data
        self.X_train, self.X_test, self.y_train, self.y_test = train_test_split(
            texts, encoded_labels, test_size=0.2, random_state=42
        )
    
    def train_model(self, epochs=10, batch_size=16):
        """
        Train the BERT model for university recommendation
        """
        # Create datasets
        train_dataset = UniversityRecommendationDataset(
            self.X_train, self.y_train, self.tokenizer
        )
        test_dataset = UniversityRecommendationDataset(
            self.X_test, self.y_test, self.tokenizer
        )
        
        # Create data loaders
        train_loader = DataLoader(train_dataset, batch_size=batch_size, shuffle=True)
        test_loader = DataLoader(test_dataset, batch_size=batch_size)
        
        # Optimizer
        optimizer = AdamW(self.model.parameters(), lr=2e-5)
        
        # Training loop
        for epoch in range(epochs):
            self.model.train()
            total_loss = 0
            
            for batch in train_loader:
                optimizer.zero_grad()
                
                input_ids = batch['input_ids'].to(self.device)
                attention_mask = batch['attention_mask'].to(self.device)
                labels = batch['labels'].to(self.device)
                
                outputs = self.model(
                    input_ids, 
                    attention_mask=attention_mask, 
                    labels=labels
                )
                
                loss = outputs.loss
                total_loss += loss.item()
                
                loss.backward()
                optimizer.step()
            
            # Validation
            self.model.eval()
            val_loss = 0
            correct_predictions = 0
            
            with torch.no_grad():
                for batch in test_loader:
                    input_ids = batch['input_ids'].to(self.device)
                    attention_mask = batch['attention_mask'].to(self.device)
                    labels = batch['labels'].to(self.device)
                    
                    outputs = self.model(
                        input_ids, 
                        attention_mask=attention_mask, 
                        labels=labels
                    )
                    
                    val_loss += outputs.loss.item()
                    
                    # Calculate accuracy
                    preds = torch.argmax(outputs.logits, dim=1)
                    correct_predictions += (preds == labels).sum().item()
            
            # Print epoch statistics
            print(f"Epoch {epoch+1}/{epochs}")
            print(f"Training Loss: {total_loss/len(train_loader):.4f}")
            print(f"Validation Loss: {val_loss/len(test_loader):.4f}")
            print(f"Validation Accuracy: {correct_predictions/len(self.X_test):.4f}\n")
        
        return self.model, self.tokenizer, self.label_encoder
    
    def save_model(self, model, tokenizer, label_encoder, save_path='university_chatbot_model'):
        """
        Save the trained model, tokenizer, and label encoder
        """
        # Create save directory
        os.makedirs(save_path, exist_ok=True)
        
        # Save model
        model.save_pretrained(save_path)
        
        # Save tokenizer
        tokenizer.save_pretrained(os.path.join(save_path, 'tokenizer'))
        
        # Save label encoder
        joblib.dump(label_encoder, os.path.join(save_path, 'label_encoder.joblib'))
        
        print(f"Model saved successfully to {save_path}")
        print("Saved files:")
        for root, dirs, files in os.walk(save_path):
            for file in files:
                print(os.path.join(root, file))

def train_and_save_model():
    # Initialize trainer
    trainer = UniversityModelTrainer(data)
    
    # Train model
    model, tokenizer, label_encoder = trainer.train_model(epochs=5)
    
    # Save model
    trainer.save_model(model, tokenizer, label_encoder)

if __name__ == '__main__':
    train_and_save_model()