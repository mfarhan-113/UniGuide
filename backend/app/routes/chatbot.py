from fastapi import APIRouter, HTTPException
from pydantic import BaseModel
from typing import List, Dict, Optional
from ..models.chatbot import UniversityRecommendationChatbot, data

router = APIRouter()

# Initialize chatbot once
chatbot = UniversityRecommendationChatbot(data, should_train=True)

class AssessmentQuestion(BaseModel):
    id: str
    question: str
    options: List[str]

class AssessmentResponse(BaseModel):
    response: str
    current_question_id: str

class ChatbotResponse(BaseModel):
    type: str
    question: Optional[AssessmentQuestion] = None
    recommendations: Optional[Dict] = None
    initial_conversation: Optional[List[Dict[str, str]]] = None

@router.post("/start-assessment")
async def start_assessment():
    """Start the assessment process"""
    try:
        # Initial conversation and first question
        initial_conversation = [
            {
                "role": "assistant",
                "content": "Welcome to the University Recommendation Chatbot! I'll help you find the best university programs based on your interests."
            }
        ]

        first_question = AssessmentQuestion(
            id="tech_curiosity",
            question="Have you ever thought about how computers, apps, and websites work?",
            options=[
                "Yes, I am curious about how technology works",
                "No, but I use them a lot",
                "Not really, I just enjoy using them"
            ]
        )

        return ChatbotResponse(
            type="next_question",
            question=first_question.dict(),
            initial_conversation=initial_conversation
        )

    except Exception as e:
        raise HTTPException(status_code=500, detail=str(e))

@router.post("/process-assessment")
async def process_assessment(response: AssessmentResponse):
    """Process user's response and return next question or recommendations"""
    try:
        # Map question IDs to their respective handlers
        question_flow = {
            "tech_curiosity": {
                "next": "problem_solving",
                "question": "Do you enjoy solving puzzles, logical problems, or brain teasers?",
                "options": [
                    "Yes, I love challenges",
                    "Sometimes, if they are interesting",
                    "No, I prefer other types of activities"
                ]
            },
            "problem_solving": {
                "next": "math_interest",
                "question": "Do you like working with numbers and mathematics?",
                "options": [
                    "Yes, I enjoy math and problem-solving",
                    "I am okay with math, but I prefer creative subjects",
                    "I do not like math at all"
                ]
            },
            "math_interest": {
                "next": "software_interest",
                "question": "Have you ever been curious about how mobile apps, websites, or video games are created?",
                "options": [
                    "Yes, I would love to learn how to make them",
                    "I have thought about it, but I do not know where to start",
                    "No, I just enjoy using them"
                ]
            },
            "software_interest": {
                "next": "software_project",
                "question": "If you could create your own software, what would it be?",
                "options": [
                    "A mobile app or website",
                    "A smart AI assistant",
                    "A security system to protect data",
                    "A game or interactive program",
                    "I do not know yet"
                ]
            },
            "software_project": {
                "next": None  # Last question
            }
        }

        # Store the response
        chatbot.assessment_results['interests'].append(response.response)

        # Get next question or generate recommendations
        current_q = question_flow.get(response.current_question_id)
        if current_q and current_q["next"]:
            next_q = question_flow[current_q["next"]]
            return ChatbotResponse(
                type="next_question",
                question=AssessmentQuestion(
                    id=current_q["next"],
                    question=next_q["question"],
                    options=next_q["options"]
                ).dict()
            )
        else:
            # Generate recommendations
            recommended_fields = chatbot.determine_recommended_fields()
            recommendations = {
                'recommended_fields': recommended_fields,
                'recommended_universities': []
            }

            # Get matching universities for each field
            for field in recommended_fields:
                field_info = chatbot.data['career_paths'].get(field, {})
                matching_universities = [
                    {
                        'name': uni['name'],
                        'programs': uni['programs'],
                        'contact': uni['contact'],
                        'budget': uni['budget'],
                        'tier': uni['tier']
                    }
                    for uni in chatbot.universities
                    if any(prog.lower() in str(field_info).lower() for prog in uni['programs'])
                ]
                recommendations['recommended_universities'].extend(matching_universities)

            return ChatbotResponse(
                type="assessment_complete",
                recommendations=recommendations
            )

    except Exception as e:
        raise HTTPException(status_code=500, detail=str(e))

@router.post("/chat")
async def chat(message: str):
    """Handle general chat queries"""
    try:
        response = chatbot.get_response(message)
        return {"response": response}
    except Exception as e:
        raise HTTPException(status_code=500, detail=str(e)) 