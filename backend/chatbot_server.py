import json
import pandas as pd
import torch
from torch.utils.data import Dataset, DataLoader
from transformers import BertTokenizer, BertModel
from sklearn.model_selection import train_test_split
from sklearn.preprocessing import LabelEncoder
import os
import torch.nn as nn
import torch.optim as optim
import joblib
from fastapi import FastAPI, HTTPException
from fastapi.middleware.cors import CORSMiddleware
from pydantic import BaseModel
from typing import List, Optional, Dict

# Load the existing data from the previous script
data = {
    "universities": [
        {
            "name": "COMSATS Institute of Information Technology",
            "programs": [
                "Bachelor of Science in Data Science",
                "BS Computer Science",
                "BS Software Engineering"
            ],
            "requirements": {
                "FSc": "Minimum 60% marks in FSc (Pre-Engineering) or equivalent.",
                "test": "COMSATS Entry Test or SAT scores."
            },
            "contact": {
                "website": "https://www.comsats.edu.pk",
                "phone": "+92-51-111-001-007"
            },
            "budget": "155k-168k",
            "tier": "Mid"
        },
        {
            "name": "National University of Sciences and Technology (NUST)",
            "programs": [
                "BS Computer Science",
                "BS Software Engineering",
                "BS Information Technology"
            ],
            "requirements": {
                "FSc": "Minimum 60% marks in FSc (Pre-Engineering) or equivalent.",
                "test": "NUST Entry Test (NET) or SAT scores."
            },
            "contact": {
                "website": "https://www.nust.edu.pk",
                "phone": "+92-51-9085100"
            },
            "budget": "168k-172k",
            "tier": "Top"
        },
        {
            "name": "International Islamic University Islamabad (IIUI)",
            "programs": [
                "BS Computer Science",
                "BS Software Engineering"
            ],
            "requirements": {
                "FSc": "Minimum 50% marks in FSc (Pre-Engineering) or equivalent.",
                "test": "IIUI Entry Test."
            },
            "contact": {
                "website": "https://www.iiu.edu.pk",
                "phone": "+92-51-9019700"
            },
            "budget": "73k-75k",
            "tier": "Standard"
        },
        {
            "name": "Bahria University",
            "programs": [
                "BS Computer Science",
                "BS Software Engineering"
            ],
            "requirements": {
                "FSc": "Minimum 60% marks in FSc (Pre-Engineering) or equivalent.",
                "test": "Bahria University Entry Test."
            },
            "contact": {
                "website": "https://bahria.edu.pk",
                "phone": "+92-51-111-111-228"
            },
            "budget": "115k-125k",
            "tier": "Mid"
        },
        {
            "name": "University of Bolton Islamabad",
            "programs": [
                "BSc (Hons) Computing"
            ],
            "requirements": {
                "FSc": "Minimum 60% marks in FSc (Pre-Engineering) or equivalent.",
                "test": "University of Bolton Entry Test."
            },
            "contact": {
                "website": "https://uobi.pk",
                "phone": "+92-51-111-262-111"
            },
            "budget": "700k-750k",
            "tier": "Top"
        },
        {
            "name": "Pakistan Institute of Engineering and Applied Sciences (PIEAS)",
            "programs": [
                "BS Computer Science",
                "BS Software Engineering"
            ],
            "requirements": {
                "FSc": "Minimum 60% marks in FSc (Pre-Engineering) or equivalent.",
                "test": "PIEAS Entry Test."
            },
            "contact": {
                "website": "https://www.pieas.edu.pk",
                "phone": "+92-51-9247000"
            },
            "budget": "70k-75k",
            "tier": "Mid"
        },
        {
            "name": "University of Engineering and Technology (UET) Islamabad",
            "programs": [
                "BS Computer Science",
                "BS Software Engineering"
            ],
            "requirements": {
                "FSc": "Minimum 60% marks in FSc (Pre-Engineering) or equivalent.",
                "test": "UET Entry Test."
            },
            "contact": {
                "website": "http://www.uet.edu.pk",
                "phone": "+92-51-111-868-348"
            },
            "budget": "50k-70k",
            "tier": "Standard"
        },
        {
            "name": "Capital University of Science and Technology (CUST)",
            "programs": [
                "BS Computer Science",
                "BS Software Engineering"
            ],
            "requirements": {
                "FSc": "Minimum 50% marks in FSc (Pre-Engineering) or equivalent.",
                "test": "CUST Entry Test."
            },
            "contact": {
                "website": "https://www.cust.edu.pk",
                "phone": "+92-51-111-287-111"
            },
            "budget": "150k-190k",
            "tier": "Mid"
        },
        {
            "name": "University of Islamabad",
            "programs": [
                "BS Computer Science",
                "BS Software Engineering"
            ],
            "requirements": {
                "FSc": "Minimum 50% marks in FSc (Pre-Engineering) or equivalent."
            },
            "contact": {
                "website": "http://www.ui.edu.pk",
                "phone": "+92-51-486-2000"
            },
            "budget": "80k-100k",
            "tier": "Standard"
        },
        {
            "name": "Shifa Tameer-e-Millat University",
            "programs": [
                "BS Computer Science"
            ],
            "requirements": {
                "FSc": "Minimum 50% marks in FSc (Pre-Engineering) or equivalent."
            },
            "contact": {
                "website": "https://www.stmu.edu.pk",
                "phone": "+92-51-846-3000"
            },
            "budget": "100k-125k",
            "tier": "Mid"
        },
        {
            "name": "FAST National University",
            "programs": [
                "Computer Science", 
                "Software Engineering", 
                "Artificial Intelligence", 
                "Information Technology"
            ],
            "requirements": {
                "FSc": "Minimum 60% in Pre-Engineering or ICS"
            },
            "contact": {
                "website": "https://www.nu.edu.pk",
                "phone": "+92-51-111-222-111"
            },
            "budget": "170k-210k",
            "tier": "Top"
        },
        {
            "name": "Air University",
            "programs": [
                "Information Technology", 
                "Computer Science", 
                "Cyber Security", 
                "Software Engineering"
            ],
            "requirements": {
                "FSc": "Minimum 55% in Pre-Engineering"
            },
            "contact": {
                "website": "https://www.air.edu.pk",
                "phone": "+92-51-9260361"
            },
            "budget": "80k-100k",
            "tier": "Mid"
        },
        {
            "name": "NUML University",
            "programs": [
                "Information Technology", 
                "Computer Science", 
                "Artificial Intelligence", 
                "Software Engineering"
            ],
            "requirements": {
                "FSc": "Minimum 50% in any group"
            },
            "contact": {
                "website": "https://www.numl.edu.pk",
                "phone": "+92-51-9245101"
            },
            "budget": "60k-80k",
            "tier": "Standard"
        }
    ],
    "user_queries": [
        {
            "query": "What programs are available?",
            "example": "Can you tell me what computer-related programs are offered at universities in Islamabad?"
        },
        {
            "query": "What are the admission criteria?",
            "example": "What are the admission requirements for the BS Computer Science program at NUST?"
        },
        {
            "query": "How can I apply?",
            "example": "What is the application process for COMSATS Institute of Information Technology?"
        },
        {
            "query": "Are there any scholarships available?",
            "example": "Does Bahria University offer any scholarships for computer science students?"
        },
        {
            "query": "What is the fee structure?",
            "example": "How much is the tuition fee for the BS Software Engineering program at IIUI?"
        },
        {
            "query": "What is the university life like?",
            "example": "Can you describe the campus life at the National University of Sciences and Technology?"
        },
        {
            "query": "What is the duration of the programs?",
            "example": "How long does it take to complete a bachelor's degree in computer science at these universities?"
        },
        {
            "query": "What are the career prospects after graduation?",
            "example": "What kind of job opportunities can I expect after completing my degree in software engineering?"
        }
    ],
    "career_paths": {
        "Software Development & Engineering": {
            "description": "Focuses on creating applications, websites, and software solutions.",
            "potential_jobs": [
                "Software Engineer",
                "Web Developer", 
                "Mobile App Developer",
                "Full-Stack Developer",
                "Software Architect"
            ],
            "average_salary": "70,000 - 150,000 PKR/month"
        },
        "Artificial Intelligence & Machine Learning": {
            "description": "Involves creating intelligent systems and teaching computers to learn.",
            "potential_jobs": [
                "AI Engineer",
                "Machine Learning Specialist",
                "Data Scientist", 
                "AI Research Scientist",
                "Natural Language Processing Engineer"
            ],
            "average_salary": "80,000 - 180,000 PKR/month"
        },
        "Cybersecurity & Ethical Hacking": {
            "description": "Focuses on protecting digital systems and networks from cyber threats.",
            "potential_jobs": [
                "Cybersecurity Analyst",
                "Ethical Hacker",
                "Information Security Specialist",
                "Network Security Engineer", 
                "Penetration Tester"
            ],
            "average_salary": "75,000 - 160,000 PKR/month"
        },
        "Data Science & Analytics": {
            "description": "Involves analyzing complex data to derive insights and make predictions.",
            "potential_jobs": [
                "Data Analyst",
                "Business Intelligence Analyst",
                "Data Scientist",
                "Big Data Engineer",
                "Data Visualization Specialist"
            ],
            "average_salary": "65,000 - 140,000 PKR/month"
        },
        "UI/UX Design & Web Development": {
            "description": "Combines creativity with technology to design user-friendly interfaces.",
            "potential_jobs": [
                "UI/UX Designer",
                "Graphic Designer",
                "Front-End Developer",
                "Interaction Designer",
                "User Experience Researcher"
            ],
            "average_salary": "60,000 - 130,000 PKR/month"
        },
        "Robotics & IoT": {
            "description": "Focuses on creating smart devices and automated systems.",
            "potential_jobs": [
                "Robotics Engineer",
                "IoT Solutions Architect",
                "Embedded Systems Engineer",
                "Automation Specialist",
                "Smart Device Developer"
            ],
            "average_salary": "70,000 - 160,000 PKR/month"
        }
    }
}

# Simple Subject Groups
SUBJECT_GROUPS = [
    "Pre-Engineering",
    "Pre-Medical",
    "ICS"
]

class UniversityDataset(Dataset):
    def __init__(self, questions, answers, universities, tokenizer, max_len=128):
        self.questions = questions
        self.answers = answers
        self.universities = universities
        self.tokenizer = tokenizer
        self.max_len = max_len
        
        # Encode universities
        self.label_encoder = LabelEncoder()
        self.encoded_universities = self.label_encoder.fit_transform(universities)
    
    def __len__(self):
        return len(self.questions)
    
    def __getitem__(self, idx):
        # Tokenize question and answer
        encoding = self.tokenizer.encode_plus(
            self.questions[idx],
            self.answers[idx],
            add_special_tokens=True,
            max_length=self.max_len,
            padding='max_length',
            truncation=True,
            return_tensors='pt'
        )
        
        return {
            'input_ids': encoding['input_ids'].flatten(),
            'attention_mask': encoding['attention_mask'].flatten(),
            'university_label': torch.tensor(self.encoded_universities[idx], dtype=torch.long)
        }

class UniversityPredictor(torch.nn.Module):
    def __init__(self, bert_model, num_universities):
        super(UniversityPredictor, self).__init__()
        self.bert = bert_model
        self.dropout = torch.nn.Dropout(0.3)
        self.classifier = torch.nn.Linear(self.bert.config.hidden_size, num_universities)
    
    def forward(self, input_ids, attention_mask):
        # Get BERT embeddings
        outputs = self.bert(
            input_ids=input_ids, 
            attention_mask=attention_mask
        )
        
        # Use the [CLS] token representation
        pooled_output = outputs.pooler_output
        
        # Dropout and classification
        x = self.dropout(pooled_output)
        logits = self.classifier(x)
        
        return logits

class UniversityModelTrainer:
    def __init__(self, data, model_save_dir='university_chatbot_model'):
        """
        Initialize the model trainer with university data
        
        Args:
            data (dict): Dictionary containing university and training data
            model_save_dir (str): Directory to save trained models
        """
        # Create model save directory if it doesn't exist
        self.model_save_dir = model_save_dir
        os.makedirs(self.model_save_dir, exist_ok=True)
        
        # Prepare device
        self.device = torch.device('cuda' if torch.cuda.is_available() else 'cpu')
        
        # Prepare tokenizer and BERT model
        self.tokenizer = BertTokenizer.from_pretrained('bert-base-uncased')
        self.bert_model = BertModel.from_pretrained('bert-base-uncased')
        
        # Prepare training data
        self.data = data
        self.prepare_training_data()
    
    def prepare_training_data(self):
        """
        Prepare comprehensive training data from university information
        """
        questions = []
        answers = []
        universities = []
        
        # Generate training data from universities
        for uni in self.data['universities']:
            for program in uni['programs']:
                # Create diverse training examples
                training_variations = [
                    f"What programs does {uni['name']} offer?",
                    f"Tell me about {program} at {uni['name']}",
                    f"I'm interested in studying {program}",
                    f"Describe the {program} program at {uni['name']}",
                ]
                
                answers_variations = [
                    f"{uni['name']} offers {program}",
                    f"{program} is a specialized program at {uni['name']} with requirements: {uni['requirements']['FSc']}",
                    f"The {program} program at {uni['name']} is an excellent choice for students",
                    f"Learn more about {program} at {uni['name']} which has specific FSc requirements: {uni['requirements']['FSc']}",
                ]
                
                # Extend training data
                questions.extend(training_variations)
                answers.extend(answers_variations)
                universities.extend([uni['name']] * len(training_variations))
        
        # Prepare data for training
        self.train_questions, self.val_questions, \
        self.train_answers, self.val_answers, \
        self.train_universities, self.val_universities = train_test_split(
            questions, answers, universities, 
            test_size=0.2, random_state=42
        )
    
    def create_dataset(self, questions, answers, universities):
        """
        Create a dataset for training and validation
        
        Args:
            questions (list): List of input questions
            answers (list): List of corresponding answers
            universities (list): List of corresponding universities
        
        Returns:
            Dataset: Prepared PyTorch dataset
        """
        # Tokenize inputs
        input_encodings = self.tokenizer(
            questions, 
            truncation=True, 
            padding=True, 
            max_length=128, 
            return_tensors='pt'
        )
        
        # Encode universities
        label_encoder = LabelEncoder()
        university_labels = label_encoder.fit_transform(universities)
        
        return {
            'input_ids': input_encodings['input_ids'],
            'attention_mask': input_encodings['attention_mask'],
            'labels': torch.tensor(university_labels, dtype=torch.long)
        }
    
    def train_model(self, epochs=5):
        """
        Train the university recommendation model
        
        Args:
            epochs (int): Number of training epochs
        """
        # Prepare training and validation datasets
        train_dataset = self.create_dataset(
            self.train_questions, 
            self.train_answers, 
            self.train_universities
        )
        val_dataset = self.create_dataset(
            self.val_questions, 
            self.val_answers, 
            self.val_universities
        )
        
        # Create model
        model = UniversityPredictor(
            self.bert_model, 
            num_universities=len(set(self.train_universities))
        ).to(self.device)
        
        # Prepare optimizer and loss
        optimizer = optim.Adam(model.parameters(), lr=2e-5)
        loss_fn = nn.CrossEntropyLoss()
        
        # Training loop
        model.train()
        for epoch in range(epochs):
            # Move data to device
            input_ids = train_dataset['input_ids'].to(self.device)
            attention_mask = train_dataset['attention_mask'].to(self.device)
            labels = train_dataset['labels'].to(self.device)
            
            # Zero gradients
            optimizer.zero_grad()
            
            # Forward pass
            outputs = model(input_ids, attention_mask)
            
            # Compute loss
            loss = loss_fn(outputs, labels)
            
            # Backward pass
            loss.backward()
            optimizer.step()
            
            print(f'Epoch {epoch+1}/{epochs}, Loss: {loss.item():.4f}')
        
        # Save trained model and tokenizer
        self.save_model(model)
    
    def save_model(self, model):
        """
        Save the trained model and related artifacts
        
        Args:
            model (nn.Module): Trained PyTorch model
        """
        try:
            print("Saving model artifacts...")
            
            # Create directories if they don't exist
            os.makedirs(self.model_save_dir, exist_ok=True)
            os.makedirs(os.path.join(self.model_save_dir, 'tokenizer'), exist_ok=True)
            os.makedirs(os.path.join(self.model_save_dir, 'bert_model'), exist_ok=True)
            
            # Save PyTorch model
            model_path = os.path.join(self.model_save_dir, 'university_model.pth')
            torch.save(model.state_dict(), model_path)
            print(f"Model saved to {model_path}")
            
            # Save tokenizer
            tokenizer_path = os.path.join(self.model_save_dir, 'tokenizer')
            self.tokenizer.save_pretrained(tokenizer_path)
            print(f"Tokenizer saved to {tokenizer_path}")
            
            # Save BERT model
            bert_path = os.path.join(self.model_save_dir, 'bert_model')
            self.bert_model.save_pretrained(bert_path)
            print(f"BERT model saved to {bert_path}")
            
        except Exception as e:
            print(f"Error saving model: {e}")
            # Try alternative saving method
            try:
                print("Attempting alternative saving method...")
                model_path = os.path.join(self.model_save_dir, 'university_model.pt')
                torch.save({
                    'model_state_dict': model.state_dict(),
                    'num_universities': len(set(self.train_universities))
                }, model_path)
                print("Model saved successfully using alternative method")
            except Exception as e2:
                print(f"Alternative saving method also failed: {e2}")
                raise e2
    
    def load_model(self):
        """
        Load a previously trained model
        
        Returns:
            tuple: Loaded model, tokenizer, and BERT model
        """
        try:
            print("Loading model artifacts...")
            
            # Load tokenizer
            tokenizer_path = os.path.join(self.model_save_dir, 'tokenizer')
            tokenizer = BertTokenizer.from_pretrained(tokenizer_path)
            print("Tokenizer loaded successfully")
            
            # Load BERT model
            bert_path = os.path.join(self.model_save_dir, 'bert_model')
            bert_model = BertModel.from_pretrained(bert_path)
            print("BERT model loaded successfully")
            
            # Create model instance
            model = UniversityPredictor(
                bert_model, 
                num_universities=len(set(self.train_universities))
            )
            
            # Load model state
            model_path = os.path.join(self.model_save_dir, 'university_model.pth')
            model.load_state_dict(torch.load(model_path))
            model.eval()  # Set to evaluation mode
            print("Model loaded successfully")
            
            return model, tokenizer, bert_model
        
        except Exception as e:
            print(f"Error loading model: {e}")
            try:
                print("Attempting to load from alternative save...")
                model_path = os.path.join(self.model_save_dir, 'university_model.pt')
                checkpoint = torch.load(model_path)
                
                model = UniversityPredictor(
                    bert_model,
                    num_universities=checkpoint['num_universities']
                )
                model.load_state_dict(checkpoint['model_state_dict'])
                model.eval()
                print("Model loaded successfully using alternative method")
                
                return model, tokenizer, bert_model
            except Exception as e2:
                print(f"Alternative loading also failed: {e2}")
                return None, None, None

class UniversityRecommendationChatbot:
    def __init__(self, data, should_train=False):
        print("Initializing UniversityRecommendationChatbot...")
        self.data = data
        self.universities = data['universities']
        
        # Initialize model trainer
        self.model_trainer = UniversityModelTrainer(data)
        
        # Check if model exists and should be trained
        model_path = os.path.join(self.model_trainer.model_save_dir, 'university_model.pth')
        tokenizer_path = os.path.join(self.model_trainer.model_save_dir, 'tokenizer')
        bert_path = os.path.join(self.model_trainer.model_save_dir, 'bert_model')
        
        model_exists = all(
            os.path.exists(path) 
            for path in [model_path, tokenizer_path, bert_path]
        )
        
        print(f"Model exists: {model_exists}, Should train: {should_train}")
        
        if should_train or not model_exists:
            print("Training new model...")
            try:
                # Remove existing model files if they exist
                if os.path.exists(self.model_trainer.model_save_dir):
                    import shutil
                    shutil.rmtree(self.model_trainer.model_save_dir)
                    print("Removed existing model files")
                
                self.model_trainer.train_model()
                print("Model training completed")
            except Exception as e:
                print(f"Error during model training: {str(e)}")
                raise
        else:
            print("Loading existing model...")
        
        # Load the trained model
        try:
            self.model, self.tokenizer, self.bert_model = self.model_trainer.load_model()
            if self.model is None:
                print("Failed to load model, training new one...")
                self.model_trainer.train_model()
                self.model, self.tokenizer, self.bert_model = self.model_trainer.load_model()
        except Exception as e:
            print(f"Error loading model: {e}")
            print("Training new model...")
            self.model_trainer.train_model()
            self.model, self.tokenizer, self.bert_model = self.model_trainer.load_model()
        
        # Initialize user profile
        self.user_profile = {
            "fsc_subject_group": None,
            "fsc_marks": None,
            "interests": None,
            "budget": None,
            "recommended_universities": []
        }
        print("UniversityRecommendationChatbot initialization complete")
    
    def get_response(self, query):
        """
        Get response for a given query
        
        Args:
            query (str): User's question
        
        Returns:
            str: Chatbot's response
        """
        try:
            # Tokenize the query
            inputs = self.tokenizer(
                query,
                return_tensors="pt",
                max_length=128,
                padding=True,
                truncation=True
            )
            
            # Get model predictions
            with torch.no_grad():
                outputs = self.model(
                    inputs['input_ids'],
                    attention_mask=inputs['attention_mask']
                )
            
            # Get predicted university
            predicted_uni_idx = torch.argmax(outputs).item()
            predicted_uni = self.model_trainer.train_universities[predicted_uni_idx]
            
            # Generate response based on query type
            if "program" in query.lower():
                programs = [uni['programs'] for uni in self.data['universities'] if uni['name'] == predicted_uni][0]
                response = f"{predicted_uni} offers the following programs: {', '.join(programs)}"
            elif "requirement" in query.lower() or "criteria" in query.lower():
                requirements = [uni['requirements'] for uni in self.data['universities'] if uni['name'] == predicted_uni][0]
                response = f"Requirements at {predicted_uni}: {requirements['FSc']}"
            elif "apply" in query.lower():
                contact = [uni['contact'] for uni in self.data['universities'] if uni['name'] == predicted_uni][0]
                response = f"To apply to {predicted_uni}, visit {contact['website']} or call {contact['phone']}"
            else:
                uni_info = [uni for uni in self.data['universities'] if uni['name'] == predicted_uni][0]
                response = f"{predicted_uni} is a {uni_info['tier']} tier university with a {uni_info['budget']} budget."
            
            return response
            
        except Exception as e:
            return f"I apologize, but I couldn't process your query. Error: {str(e)}"
    
    def interactive_chat(self):
        """
        Interactive chatbot interface for university recommendations
        """
        print("Welcome to the University Recommendation Chatbot!")
        
        # Conduct interest assessment
        interest_assessment = InterestAssessmentChatbot(self.data)
        interest_assessment.conduct_interest_assessment()
        
        # Option to continue or exit
        while True:
            print("\nDo you want to:")
            print("1. Get more details")
            print("2. Start over")
            print("3. Exit")
            
            choice = input("Enter your choice (1/2/3): ").strip()
            
            if choice == '1':
                interest_assessment.provide_more_details()
            elif choice == '2':
                self.interactive_chat()
            elif choice == '3':
                print("Thank you for using the University Recommendation Chatbot!")
                break
    
    def provide_more_details(self):
        """
        Provide additional details about recommended universities
        """
        if not self.user_profile['recommended_universities']:
            print("No universities to show details for.")
            return
        
        print("\nDetailed University Information:")
        for i, uni in enumerate(self.user_profile['recommended_universities'], 1):
            print(f"\n{i}. {uni['name']}")
            print("   Programs:")
            for prog in uni['programs']:
                print(f"   - {prog}")
            print(f"   Website: {uni['contact']['website']}")
            print(f"   Phone: {uni['contact']['phone']}")
            print(f"   Budget: {uni['budget']} | Tier: {uni['tier']}")

class InterestAssessmentChatbot(UniversityRecommendationChatbot):
    def __init__(self, data):
        super().__init__(data)
        self.assessment_results = {
            'interests': [],
            'learning_style': None,
            'career_preferences': [],
            'recommended_fields': [],
            'recommended_universities': []
        }
    
    def conduct_interest_assessment(self):
        """
        Comprehensive interest assessment questionnaire
        """
        print("\n--- Computer Science Interest Assessment ---")
        print("Answer the following questions to help us understand your interests and potential career paths.")
        
        # 1. Understanding Student's Interests
        print("\n1. Technology Curiosity")
        tech_curiosity = self.multiple_choice_question(
            "Have you ever thought about how computers, apps, and websites work?",
            [
                "Yes, I am curious about how technology works", 
                "No, but I use them a lot", 
                "Not really, I just enjoy using them"
            ]
        )
        
        print("\n2. Problem-Solving Aptitude")
        problem_solving = self.multiple_choice_question(
            "Do you enjoy solving puzzles, logical problems, or brain teasers?",
            [
                "Yes, I love challenges", 
                "Sometimes, if they are interesting", 
                "No, I prefer other types of activities"
            ]
        )
        
        print("\n3. Mathematical Inclination")
        math_interest = self.multiple_choice_question(
            "Do you like working with numbers and mathematics?",
            [
                "Yes, I enjoy math and problem-solving", 
                "I am okay with math, but I prefer creative subjects", 
                "I do not like math at all"
            ]
        )
        
        # 2. Computer Science Concepts
        print("\n4. Software Creation Interest")
        software_interest = self.multiple_choice_question(
            "Have you ever been curious about how mobile apps, websites, or video games are created?",
            [
                "Yes, I would love to learn how to make them", 
                "I have thought about it, but I do not know where to start", 
                "No, I just enjoy using them"
            ]
        )
        
        print("\n5. Software Project Preference")
        software_project = self.multiple_choice_question(
            "If you could create your own software, what would it be?",
            [
                "A mobile app or website", 
                "A smart AI assistant", 
                "A security system to protect data", 
                "A game or interactive program", 
                "I do not know yet"
            ]
        )
        
        # Store the results in assessment_results
        self.assessment_results['interests'] = [
            tech_curiosity, 
            problem_solving, 
            math_interest, 
            software_interest, 
            software_project
        ]
        
        # Analyze results and provide recommendations
        self.analyze_assessment_results()
    
    def multiple_choice_question(self, question, options):
        """
        Helper method to ask multiple-choice questions
        """
        print(f"\n{question}")
        for i, option in enumerate(options, 1):
            print(f"{i}. {option}")
        
        while True:
            try:
                choice = int(input("Enter the number of your choice: "))
                if 1 <= choice <= len(options):
                    return options[choice - 1]
                else:
                    print("Invalid choice. Please try again.")
            except ValueError:
                print("Please enter a valid number.")
    
    def analyze_assessment_results(self):
        """
        Comprehensive analysis of assessment results with detailed recommendations
        """
        # Mapping of career paths to specific program keywords
        career_program_mapping = {
            "Software Development & Engineering": [
                "Software Engineering", 
                "Computer Science", 
                "Software Development", 
                "Computing"
            ],
            "Artificial Intelligence & Machine Learning": [
                "Artificial Intelligence", 
                "Machine Learning", 
                "Data Science", 
                "AI"
            ],
            "Cybersecurity & Ethical Hacking": [
                "Cybersecurity", 
                "Information Security", 
                "Network Security", 
                "Ethical Hacking"
            ],
            "Data Science & Analytics": [
                "Data Science", 
                "Big Data", 
                "Business Analytics", 
                "Data Analytics"
            ],
            "UI/UX Design & Web Development": [
                "User Experience Design", 
                "Web Development", 
                "Interactive Media", 
                "Digital Design"
            ],
            "Robotics & IoT": [
                "Robotics", 
                "Internet of Things", 
                "Embedded Systems", 
                "Automation Engineering"
            ]
        }
        
        # Determine recommended fields based on assessment
        recommended_fields = self.determine_recommended_fields()
        
        # Print recommendations
        print("\n--- Personalized Recommendations ---")
        
        # Comprehensive recommendations for each field
        for field in recommended_fields:
            print(f"\n{field} Recommendations:")
            
            # Career Path Details
            career_path = self.data['career_paths'][field]
            print(f"Description: {career_path['description']}")
            
            # Potential Jobs
            print("\nPotential Jobs:")
            for job in career_path['potential_jobs']:
                print(f"- {job}")
            
            # Salary Information
            print(f"\nAverage Salary Range: {career_path['average_salary']}")
            
            # Find matching programs and universities
            matching_programs = career_program_mapping.get(field, [])
            
            # University and Program Recommendations
            print("\nRecommended Programs and Universities:")
            recommended_universities = []
            
            for uni in self.universities:
                # Find programs that match the career field
                matching_uni_programs = [
                    prog for prog in uni['programs']
                    if any(keyword.lower() in prog.lower() for keyword in matching_programs)
                ]
                
                # If matching programs found, add to recommendations
                if matching_uni_programs:
                    recommended_universities.append({
                        'name': uni['name'],
                        'programs': matching_uni_programs,
                        'contact': uni['contact'],
                        'budget': uni['budget']
                    })
            
            # Display recommended universities
            if recommended_universities:
                for uni in recommended_universities:
                    print(f"\nUniversity: {uni['name']}")
                    print(f"Budget: {uni['budget']}")
                    print("Matching Programs:")
                    for prog in uni['programs']:
                        print(f"- {prog}")
                    print(f"Contact: {uni['contact']['phone']}")
                    print(f"Website: {uni['contact']['website']}")
            else:
                print("No specific universities found for this field.")
        
        # Save the recommendations
        self.save_recommendations(recommended_fields, recommended_universities)
    
    def save_recommendations(self, recommended_fields, recommended_universities):
        """
        Save the recommendations to a file for future reference
        """
        import json
        from datetime import datetime
        
        # Prepare recommendation data
        recommendation_data = {
            'timestamp': datetime.now().isoformat(),
            'recommended_fields': recommended_fields,
            'recommended_universities': recommended_universities
        }
        
        # Ensure recommendations directory exists
        import os
        os.makedirs('recommendations', exist_ok=True)
        
        # Generate unique filename
        filename = f"recommendations/recommendation_{datetime.now().strftime('%Y%m%d_%H%M%S')}.json"
        
        # Save recommendations
        with open(filename, 'w') as f:
            json.dump(recommendation_data, f, indent=4)
        
        print(f"\nRecommendations saved to {filename}")
    
    def determine_recommended_fields(self):
        """
        Determine recommended fields based on assessment results
        """
        recommended_fields = []
        
        # Mapping of assessment results to career fields
        interest_field_mapping = {
            "Yes, I am curious about how technology works": "Software Development & Engineering",
            "A smart AI assistant": "Artificial Intelligence & Machine Learning",
            "A security system to protect data": "Cybersecurity & Ethical Hacking",
            "I enjoy math and problem-solving": "Data Science & Analytics",
            "A mobile app or website": "UI/UX Design & Web Development",
            "A game or interactive program": "Robotics & IoT"
        }
        
        # Check each interest for potential field match
        for interest in self.assessment_results['interests']:
            if interest in interest_field_mapping:
                field = interest_field_mapping[interest]
                if field not in recommended_fields:
                    recommended_fields.append(field)
        
        # Fallback if no fields found
        if not recommended_fields:
            recommended_fields = ["No Recommendation"]
        
        return recommended_fields

app = FastAPI()

# Add CORS middleware
app.add_middleware(
    CORSMiddleware,
    allow_origins=["http://localhost:3000"],  # React app's address
    allow_credentials=True,
    allow_methods=["*"],
    allow_headers=["*"],
)

# Assessment questions
ASSESSMENT_QUESTIONS = [
    {
        "id": 1,
        "section": "Technology Curiosity",
        "text": "Have you ever thought about how computers, apps, and websites work?",
        "options": [
            "Yes, I am curious about how technology works",
            "No, but I use them a lot",
            "Not really, I just enjoy using them"
        ]
    },
    {
        "id": 2,
        "section": "Problem-Solving Aptitude",
        "text": "Do you enjoy solving puzzles, logical problems, or brain teasers?",
        "options": [
            "Yes, I love challenges",
            "Sometimes, if they are interesting",
            "No, I prefer other types of activities"
        ]
    },
    {
        "id": 3,
        "section": "Mathematical Inclination",
        "text": "Do you like working with numbers and mathematics?",
        "options": [
            "Yes, I enjoy math and problem-solving",
            "I am okay with math, but I prefer creative subjects",
            "I do not like math at all"
        ]
    },
    {
        "id": 4,
        "section": "Software Creation Interest",
        "text": "Have you ever been curious about how mobile apps, websites, or video games are created?",
        "options": [
            "Yes, I would love to learn how to make them",
            "I have thought about it, but I do not know where to start",
            "No, I just enjoy using them"
        ]
    },
    {
        "id": 5,
        "section": "Software Project Preference",
        "text": "If you could create your own software, what would it be?",
        "options": [
            "A mobile app or website",
            "A smart AI assistant",
            "A security system to protect data",
            "A game or interactive program",
            "I do not know yet"
        ]
    }
]

# Request/Response models
class AssessmentAnswer(BaseModel):
    question: str
    answer: str

class AssessmentRequest(BaseModel):
    answer: str
    current_question: dict

class ChatRequest(BaseModel):
    message: str
    context: Optional[Dict] = None

class RecommendationRequest(BaseModel):
    assessment_answers: List[Dict[str, str]]

@app.post("/start-assessment")
async def start_assessment():
    """Start the assessment process"""
    try:
        print("Starting assessment process...")
        # Return first question
        first_question = ASSESSMENT_QUESTIONS[0]
        print(f"Returning first question: {first_question}")
        
        return {
            "status": "success",
            "question": first_question
        }
    except Exception as e:
        print(f"Error in start_assessment: {str(e)}")
        raise HTTPException(status_code=500, detail=str(e))

@app.post("/process-assessment")
async def process_assessment(request: AssessmentRequest):
    """Process each assessment answer and return the next question"""
    try:
        print(f"Processing assessment answer: {request.answer}")
        print(f"Current question: {request.current_question}")
        
        current_id = request.current_question.get("id")
        if current_id is None:
            raise HTTPException(status_code=400, detail="Invalid question format: missing id")
        
        # Find next question
        next_question = None
        for question in ASSESSMENT_QUESTIONS:
            if question["id"] == current_id + 1:
                next_question = question
                break
        
        if next_question:
            print(f"Returning next question: {next_question}")
            return {
                "status": "success",
                "type": "next_question",
                "question": next_question
            }
        else:
            print("Assessment complete")
            return {
                "status": "success",
                "type": "assessment_complete",
                "message": "Assessment complete"
            }
            
    except Exception as e:
        print(f"Process assessment error: {str(e)}")
        raise HTTPException(status_code=500, detail=str(e))

@app.post("/get-recommendations")
async def get_recommendations(request: RecommendationRequest):
    """Generate recommendations based on assessment answers"""
    try:
        print("Generating recommendations...")
        print(f"Assessment answers: {request.assessment_answers}")
        
        # Process answers and generate recommendations
        career_fields = []
        recommended_universities = []
        
        # Map answers to career fields
        for answer_dict in request.assessment_answers:
            answer = answer_dict.get('answer', '').lower()
            
            if "technology works" in answer:
                career_fields.append({
                    "name": "Software Development & Engineering",
                    "details": data['career_paths']["Software Development & Engineering"]
                })
            elif "ai assistant" in answer:
                career_fields.append({
                    "name": "Artificial Intelligence & Machine Learning",
                    "details": data['career_paths']["Artificial Intelligence & Machine Learning"]
                })
            elif "security system" in answer:
                career_fields.append({
                    "name": "Cybersecurity & Ethical Hacking",
                    "details": data['career_paths']["Cybersecurity & Ethical Hacking"]
                })
            elif "math and problem-solving" in answer:
                career_fields.append({
                    "name": "Data Science & Analytics",
                    "details": data['career_paths']["Data Science & Analytics"]
                })
            elif "mobile app or website" in answer:
                career_fields.append({
                    "name": "UI/UX Design & Web Development",
                    "details": data['career_paths']["UI/UX Design & Web Development"]
                })
            elif "game or interactive program" in answer:
                career_fields.append({
                    "name": "Robotics & IoT",
                    "details": data['career_paths']["Robotics & IoT"]
                })

        # Remove duplicate career fields by name
        seen_fields = set()
        unique_career_fields = []
        for field in career_fields:
            if field['name'] not in seen_fields:
                seen_fields.add(field['name'])
                unique_career_fields.append(field)
        career_fields = unique_career_fields

        # If no career fields found, add default
        if not career_fields:
            career_fields.append({
                "name": "Software Development & Engineering",
                "details": data['career_paths']["Software Development & Engineering"]
            })

        # Get university recommendations based on career fields
        for field in career_fields:
            field_name = field['name'].lower()
            for uni in data['universities']:
                # Check if university has relevant programs
                has_relevant_program = any(
                    field_name in program.lower() or
                    any(keyword.lower() in program.lower() 
                        for keyword in field['details']['potential_jobs'])
                    for program in uni['programs']
                )
                if has_relevant_program and uni not in recommended_universities:
                    recommended_universities.append(uni)

        # If no specific matches, include top universities
        if not recommended_universities:
            recommended_universities = data['universities'][:5]
        else:
            # Limit to top 5 universities
            recommended_universities = recommended_universities[:5]

        print(f"Career Fields: {[field['name'] for field in career_fields]}")
        print(f"Universities: {[uni['name'] for uni in recommended_universities]}")

        return {
            "status": "success",
            "career_fields": career_fields,
            "universities": recommended_universities
        }
    except Exception as e:
        print(f"Error generating recommendations: {str(e)}")
        raise HTTPException(status_code=500, detail=str(e))

@app.post("/chat")
async def chat(request: ChatRequest):
    """Handle follow-up chat questions"""
    try:
        # Initialize chatbot
        chatbot = UniversityRecommendationChatbot(data)
        
        # Get response from chatbot
        response = chatbot.get_response(request.message)
        
        return {
            "status": "success",
            "response": response
        }
    except Exception as e:
        raise HTTPException(status_code=500, detail=str(e))

# Add this at the end of the file
if __name__ == "__main__":
    import uvicorn
    uvicorn.run(app, host="0.0.0.0", port=5001)