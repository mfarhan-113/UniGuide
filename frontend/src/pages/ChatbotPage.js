import React, { useState, useEffect } from 'react';
import axios from 'axios';
import './ChatbotPage.css';

const ChatbotPage = () => {
    const [conversation, setConversation] = useState([]);
    const [currentQuestion, setCurrentQuestion] = useState(null);
    const [isAssessmentComplete, setIsAssessmentComplete] = useState(false);
    const [recommendations, setRecommendations] = useState(null);
    const [userInput, setUserInput] = useState('');
    const [isLoading, setIsLoading] = useState(false);
    const [assessmentAnswers, setAssessmentAnswers] = useState([]);
    const messagesEndRef = React.useRef(null);

    useEffect(() => {
        startAssessment();
    }, []);

    const startAssessment = async () => {
        try {
            setIsLoading(true);
            console.log('Starting assessment...');
            const response = await axios.post('http://localhost:5001/start-assessment');
            console.log('Start Assessment Response:', response.data);

            // Initialize conversation with welcome messages
            const initialConversation = [
                {
                    role: 'assistant',
                    content: "Welcome to the University Recommendation Chatbot! 🎓"
                },
                {
                    role: 'assistant',
                    content: "--- Computer Science Interest Assessment ---"
                },
                {
                    role: 'assistant',
                    content: "I'll ask you a few questions to understand your interests and help you find the best career path and university programs. Let's begin!"
                }
            ];

            setConversation(initialConversation);

            // Reset assessment state
            setAssessmentAnswers([]);
            setIsAssessmentComplete(false);
            setRecommendations(null);

            // Set first question from backend
            if (response.data.question) {
                const question = response.data.question;
                setCurrentQuestion(question);
                setConversation(prev => [...prev, {
                    role: 'assistant',
                    content: question.text
                }]);
                console.log('Setting current question:', question);
            } else {
                throw new Error('No initial question received from server');
            }

        } catch (error) {
            console.error('Error starting assessment:', error);
            setConversation([{
                role: 'assistant',
                content: `Sorry, I encountered an error starting the assessment: ${error.response?.data?.detail || error.message}. Please try refreshing the page.`
            }]);
        } finally {
            setIsLoading(false);
        }
    };

    const handleOptionSelect = async (option) => {
        try {
            setIsLoading(true);
            console.log('Selected option:', option);
            console.log('Current question:', currentQuestion);

            // Add user's choice to conversation
            setConversation(prev => [...prev, {
                role: 'user',
                content: option
            }]);

            // Process the selected option
            const response = await axios.post('http://localhost:5001/process-assessment', {
                answer: option,
                current_question: currentQuestion
            });
            console.log('Process assessment response:', response.data);

            if (response.data.type === 'next_question') {
                const nextQuestion = response.data.question;
                console.log('Next question:', nextQuestion);

                // Add section header if it's a new section
                if (nextQuestion.section) {
                    setConversation(prev => [...prev, {
                        role: 'assistant',
                        content: `\n--- ${nextQuestion.section} ---`
                    }]);
                }

                // Add the next question
                setCurrentQuestion(nextQuestion);
                setConversation(prev => [...prev, {
                    role: 'assistant',
                    content: nextQuestion.text
                }]);
                
                // Store the new answer
                setAssessmentAnswers(prev => [...prev, { answer: option }]);
            } else if (response.data.type === 'assessment_complete') {
                console.log('Assessment complete, getting recommendations...');
                // Assessment complete, get recommendations from model
                const recommendationsResponse = await axios.post('http://localhost:5001/get-recommendations', {
                    assessment_answers: [...assessmentAnswers, { answer: option }]
                });
                console.log('Recommendations response:', recommendationsResponse.data);
                
                setIsAssessmentComplete(true);
                if (recommendationsResponse.data.status === 'success') {
                    displayRecommendations(recommendationsResponse.data);
                } else {
                    setConversation(prev => [...prev, {
                        role: 'assistant',
                        content: 'Sorry, I encountered an error generating recommendations.'
                    }]);
                }
            } else {
                console.error('Unexpected response type:', response.data.type);
                setConversation(prev => [...prev, {
                    role: 'assistant',
                    content: 'Sorry, I encountered an unexpected response. Please try again.'
                }]);
            }

        } catch (error) {
            console.error('Option selection failed:', error);
            setConversation(prev => [...prev, {
                role: 'assistant',
                content: `Sorry, I encountered an error: ${error.response?.data?.detail || error.message}`
            }]);
        } finally {
            setIsLoading(false);
        }
    };

    const displayRecommendations = (data) => {
        const recommendationMessages = [
            {
                role: 'assistant',
                content: '--- Personalized Recommendations Based on Your Assessment ---'
            }
        ];

        // Display career fields
        if (data.career_fields && data.career_fields.length > 0) {
            recommendationMessages.push({
                role: 'assistant',
                content: '\nRecommended Career Fields:'
            });
            
            data.career_fields.forEach(field => {
                const content = [
                    `\n${field.name}`,
                    `Description: ${field.details.description}`,
                    '\nPotential Jobs:',
                    ...field.details.potential_jobs.map(job => `• ${job}`),
                    `\nAverage Salary: ${field.details.average_salary}`
                ].join('\n');
                
                recommendationMessages.push({
                    role: 'assistant',
                    content: content
                });
            });
        } else {
            recommendationMessages.push({
                role: 'assistant',
                content: '\nNo specific career fields matched your interests. Here are some general recommendations.'
            });
        }

        // Display university recommendations
        if (data.universities && data.universities.length > 0) {
            recommendationMessages.push({
                role: 'assistant',
                content: '\n--- Recommended Universities ---'
            });
            
            data.universities.forEach(uni => {
                const content = [
                    `\n${uni.name}`,
                    `Programs: ${uni.programs.join(', ')}`,
                    `Requirements: ${uni.requirements.FSc}`,
                    uni.requirements.test ? `Entry Test: ${uni.requirements.test}` : '',
                    `Budget: ${uni.budget}`,
                    `Tier: ${uni.tier}`,
                    `Contact: ${uni.contact.phone}`,
                    `Website: ${uni.contact.website}`
                ].filter(line => line).join('\n');
                
                recommendationMessages.push({
                    role: 'assistant',
                    content: content
                });
            });

            // Add follow-up prompt
            recommendationMessages.push({
                role: 'assistant',
                content: '\nYou can ask me specific questions about any of these universities or programs!'
            });
        } else {
            recommendationMessages.push({
                role: 'assistant',
                content: '\nNo specific universities matched your criteria. Please try adjusting your preferences.'
            });
        }

        // Add debug message
        console.log('Setting recommendations:', data);
        
        setConversation(prev => [...prev, ...recommendationMessages]);
        setRecommendations(data);
    };

    const handleChatSubmit = async (e) => {
        e.preventDefault();
        if (!userInput.trim()) return;

        try {
            setIsLoading(true);
            
            // Add user's message to conversation
            setConversation(prev => [...prev, { 
                role: 'user', 
                content: userInput 
            }]);

            // Get response from chatbot
            const response = await axios.post('http://localhost:5001/chat', {
                message: userInput,
                context: recommendations // Send recommendations context for better responses
            });

            // Add chatbot's response
            setConversation(prev => [...prev, {
                role: 'assistant',
                content: response.data.response
            }]);

            setUserInput('');
        } catch (error) {
            console.error('Chat error:', error);
            setConversation(prev => [...prev, {
                role: 'assistant',
                content: 'Sorry, I encountered an error. Please try again.'
            }]);
        } finally {
            setIsLoading(false);
        }
    };

    return (
        <div className="chatbot-container">
            <div className="messages">
                {conversation.map((msg, index) => (
                    <div key={index} className={`message ${msg.role}`}>
                        {msg.content}
                    </div>
                ))}
                {currentQuestion && !isAssessmentComplete && (
                    <div className="options">
                        {currentQuestion.options && currentQuestion.options.map((option, index) => (
                            <button
                                key={index}
                                onClick={() => handleOptionSelect(option)}
                                className="option-button"
                                disabled={isLoading}
                            >
                                {option}
                            </button>
                        ))}
                    </div>
                )}
                {isLoading && (
                    <div className="message assistant">
                        <div className="typing-indicator">
                            <span></span>
                            <span></span>
                            <span></span>
                        </div>
                    </div>
                )}
                <div ref={messagesEndRef} />
            </div>
            {isAssessmentComplete && (
                <div className="chat-input">
                    <form onSubmit={handleChatSubmit}>
                        <input
                            type="text"
                            value={userInput}
                            onChange={(e) => setUserInput(e.target.value)}
                            placeholder="Ask me about any university or program..."
                            disabled={isLoading}
                        />
                        <button type="submit" disabled={isLoading || !userInput.trim()}>
                            Send
                        </button>
                    </form>
                </div>
            )}
        </div>
    );
};

export default ChatbotPage;