import React, { useState, useEffect, useRef } from 'react';
import axios from 'axios';
import './Chatbot.css';

function Chatbot() {
  const [messages, setMessages] = useState([]);
  const [currentQuestion, setCurrentQuestion] = useState(null);
  const [isAssessmentComplete, setIsAssessmentComplete] = useState(false);
  const [recommendations, setRecommendations] = useState(null);
  const messagesEndRef = useRef(null);

  const scrollToBottom = () => {
    messagesEndRef.current?.scrollIntoView({ behavior: "smooth" });
  };

  useEffect(() => {
    scrollToBottom();
  }, [messages]);

  useEffect(() => {
    // Start assessment when component mounts
    startAssessment();
  }, []);

  const startAssessment = async () => {
    try {
      const response = await axios.post('http://localhost:5001/start-assessment');
      const { initial_conversation, first_question } = response.data;
      
      setMessages(initial_conversation);
      setCurrentQuestion(first_question);
    } catch (error) {
      console.error('Error starting assessment:', error);
      setMessages([{ role: 'assistant', content: 'Sorry, there was an error starting the assessment.' }]);
    }
  };

  const handleOptionSelect = async (option) => {
    try {
      // Add user's response to messages
      setMessages(prev => [...prev, 
        { role: 'user', content: option },
        { role: 'assistant', content: 'Processing your response...' }
      ]);

      const response = await axios.post('http://localhost:5001/process-assessment', {
        response: option,
        current_question_id: currentQuestion.id
      });

      // Remove the "Processing..." message
      setMessages(prev => prev.slice(0, -1));

      if (response.data.type === 'next_question') {
        setCurrentQuestion(response.data.question);
        setMessages(prev => [...prev, 
          { role: 'assistant', content: response.data.question.question }
        ]);
      } else if (response.data.type === 'assessment_complete') {
        setIsAssessmentComplete(true);
        setRecommendations(response.data.recommendations);
        displayRecommendations(response.data.recommendations);
      }
    } catch (error) {
      console.error('Error processing response:', error);
      setMessages(prev => [...prev, 
        { role: 'assistant', content: 'Sorry, there was an error processing your response.' }
      ]);
    }
  };

  const displayRecommendations = (recommendations) => {
    const { recommended_fields, recommended_universities } = recommendations;
    
    // Add a header message
    setMessages(prev => [...prev, 
      { role: 'assistant', content: '🎓 Based on your responses, here are your personalized recommendations:' }
    ]);

    // Display recommended fields
    if (recommended_fields && recommended_fields.length > 0) {
      setMessages(prev => [...prev, 
        { role: 'assistant', content: '💼 Recommended Career Fields:' }
      ]);

      recommended_fields.forEach(field => {
        setMessages(prev => [...prev, {
          role: 'assistant',
          content: `
🔹 ${field.name}
📝 Description: ${field.description}
💰 Average Salary: ${field.average_salary}
👨‍💼 Potential Jobs:
${field.potential_jobs.map(job => `   • ${job}`).join('\n')}`
        }]);
      });
    }

    // Display recommended universities
    if (recommended_universities && recommended_universities.length > 0) {
      setMessages(prev => [...prev, 
        { role: 'assistant', content: '🏛️ Recommended Universities:' }
      ]);

      recommended_universities.forEach(uni => {
        setMessages(prev => [...prev, {
          role: 'assistant',
          content: `
🎓 ${uni.name} (${uni.confidence} match)
📚 Programs:
${uni.programs.map(prog => `   • ${prog}`).join('\n')}
🎯 Matched Based On:
${uni.matches.map(match => `   • ${match}`).join('\n')}
💰 Budget: ${uni.budget}
🏆 Tier: ${uni.tier}
📝 Requirements: ${uni.requirements.FSc}
📞 Contact: ${uni.contact.phone}
🌐 Website: ${uni.contact.website}`
        }]);
      });
    }

    // If no recommendations found
    if ((!recommended_fields || recommended_fields.length === 0) && 
        (!recommended_universities || recommended_universities.length === 0)) {
      setMessages(prev => [...prev, {
        role: 'assistant',
        content: `Based on your responses, I recommend exploring more about computer science and technology to help determine your interests. Consider:

1. Taking some basic programming courses online
2. Exploring different areas of computer science through free resources
3. Talking to professionals in the field
4. Trying hands-on projects in different areas

This will help you better understand which specific areas interest you the most.`
      }]);
    }

    // Add a final message
    setMessages(prev => [...prev, 
      { role: 'assistant', content: 'Would you like to know more about any specific university or career field?' }
    ]);
  };

  return (
    <div className="chatbot-container">
      <div className="messages">
        {messages.map((msg, index) => (
          <div key={index} className={`message ${msg.role}`}>
            {msg.content}
          </div>
        ))}
        {currentQuestion && !isAssessmentComplete && (
          <div className="options">
            {currentQuestion.options.map((option, index) => (
              <button
                key={index}
                onClick={() => handleOptionSelect(option)}
                className="option-button"
              >
                {option}
              </button>
            ))}
          </div>
        )}
        <div ref={messagesEndRef} />
      </div>
    </div>
  );
}

export default Chatbot;