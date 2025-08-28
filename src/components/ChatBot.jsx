import React, { useState, useRef, useEffect } from 'react';
import './Chatbot.css';

const ChatBot = () => {
  // Core state management
  const [messages, setMessages] = useState([]);
  
  // Backend-driven state
  const [sessionId, setSessionId] = useState(null);
  const [currentQuestion, setCurrentQuestion] = useState(null);
  const [userData, setUserData] = useState({});
  const [isLoading, setIsLoading] = useState(false);
  
  // Input state
  const [userInput, setUserInput] = useState('');
  
  const fileInputRef = useRef(null);
  const messagesEndRef = useRef(null);

  // API Configuration
  const API_BASE_URL = process.env.NODE_ENV === 'production' 
    ? process.env.REACT_APP_API_URL || 'https://your-production-url.com/api'
    : 'http://localhost:5000/api';

  useEffect(() => {
    scrollToBottom();
  }, [messages]);

  useEffect(() => {
    initializeBackendConversation();
  }, []);

  const scrollToBottom = () => {
    messagesEndRef.current?.scrollIntoView({ behavior: "smooth" });
  };

  const addMessage = (text, sender) => {
    setMessages(prev => [...prev, { text, sender }]);
  };

  // =================== BACKEND-DRIVEN FUNCTIONS ===================

  const initializeBackendConversation = async () => {
    try {
      setIsLoading(true);
      
      const response = await fetch(`${API_BASE_URL}/conversation/start`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' }
      });
      
      if (!response.ok) {
        throw new Error(`HTTP error! status: ${response.status}`);
      }
      
      const data = await response.json();
      
      if (data.success && data.question) {
        setSessionId(data.sessionId);
        setCurrentQuestion(data.question);
        setMessages([{ text: data.question.text, sender: 'bot' }]);
      } else {
        throw new Error('Invalid response from backend');
      }
    } catch (error) {
      console.error('Backend conversation error:', error);
      addMessage("Hi welcome to PayanaOverseas! How can I assist you today?", 'bot');
    } finally {
      setIsLoading(false);
    }
  };

  const handleBackendResponse = async (response) => {
    if (!sessionId || !currentQuestion || isLoading) return;

    try {
      setIsLoading(true);
      addMessage(Array.isArray(response) ? response.join(', ') : response.toString(), 'user');
      
      const apiResponse = await fetch(`${API_BASE_URL}/conversation/respond`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          sessionId,
          questionId: currentQuestion.id,
          response
        })
      });
      
      if (!apiResponse.ok) {
        throw new Error(`HTTP error! status: ${apiResponse.status}`);
      }
      
      const data = await apiResponse.json();
      
      if (data.success) {
        if (data.completed) {
          setUserData(data.userData);
          await handleConversationComplete(data.userData);
        } else if (data.question) {
          setCurrentQuestion(data.question);
          setUserData(data.userData || {});
          
          setTimeout(() => {
            addMessage(data.question.text, 'bot');
          }, 500);
        }
      } else {
        setTimeout(() => {
          addMessage(data.error || 'Please provide a valid response.', 'bot');
        }, 300);
      }
    } catch (error) {
      console.error('Backend response error:', error);
      addMessage('Sorry, there was a technical issue. Please try again.', 'bot');
    } finally {
      setIsLoading(false);
    }
  };

  const handleConversationComplete = async (finalUserData) => {
    try {
      addMessage('🎉 Processing your comprehensive profile...', 'bot');
      
      setTimeout(() => {
        showEnhancedSummary(finalUserData);
      }, 1000);
      
    } catch (error) {
      console.error('Error completing conversation:', error);
      addMessage('Thank you! Our team will contact you shortly.', 'bot');
    }
  };

  const showEnhancedSummary = (finalUserData) => {
    const summaryHtml = `
      <div style="background: linear-gradient(135deg, #f8f9fa, #e9ecef); padding: 25px; border-radius: 15px; margin: 15px 0; border: 2px solid #e60023;">
        <h3 style="color: #e60023; margin-bottom: 20px; font-size: 1.3rem; text-align: center;">🎉 Profile Assessment Complete!</h3>
        
        <div style="display: grid; grid-template-columns: 1fr 1fr; gap: 20px; margin: 20px 0;">
          <div style="background: white; padding: 20px; border-radius: 10px; border-left: 4px solid #e60023;">
            <h4 style="color: #e60023; margin-top: 0; font-size: 16px;">👤 Personal Details</h4>
            <p style="margin: 8px 0; font-size: 14px;"><strong>Name:</strong> ${finalUserData.name || 'Not provided'}</p>
            <p style="margin: 8px 0; font-size: 14px;"><strong>Age:</strong> ${finalUserData.age || 'Not provided'}</p>
            <p style="margin: 8px 0; font-size: 14px;"><strong>City:</strong> ${finalUserData.currentCity || 'Not provided'}</p>
            <p style="margin: 8px 0; font-size: 14px;"><strong>Email:</strong> ${finalUserData.email || 'Not provided'}</p>
            <p style="margin: 8px 0; font-size: 14px;"><strong>Phone:</strong> ${finalUserData.phone || 'Not provided'}</p>
          </div>
          
          <div style="background: white; padding: 20px; border-radius: 10px; border-left: 4px solid #4CAF50;">
            <h4 style="color: #4CAF50; margin-top: 0; font-size: 16px;">🎓 Professional Profile</h4>
            <p style="margin: 8px 0; font-size: 14px;"><strong>Qualification:</strong> ${finalUserData.qualification || 'Not provided'}</p>
            <p style="margin: 8px 0; font-size: 14px;"><strong>UG Major:</strong> ${finalUserData.ugMajor || 'Not applicable'}</p>
            <p style="margin: 8px 0; font-size: 14px;"><strong>Experience:</strong> ${finalUserData.experienceYears || finalUserData.previousExperience || 'Not specified'}</p>
            <p style="margin: 8px 0; font-size: 14px;"><strong>Current Role:</strong> ${finalUserData.currentJobTitle || 'Not specified'}</p>
            <p style="margin: 8px 0; font-size: 14px;"><strong>Industry:</strong> ${finalUserData.industry || 'Not specified'}</p>
          </div>
        </div>
        
        <div style="background: linear-gradient(135deg, #e60023, #b8001f); color: white; padding: 25px; border-radius: 15px; margin: 20px 0; text-align: center;">
          <h4 style="margin: 0 0 15px 0; font-size: 18px;">📞 What Happens Next?</h4>
          <div style="display: grid; grid-template-columns: 1fr 1fr; gap: 20px; margin: 15px 0; text-align: left;">
            <div>
              <p style="margin: 5px 0; font-size: 14px;">✅ Expert profile review</p>
              <p style="margin: 5px 0; font-size: 14px;">✅ Custom migration plan</p>
            </div>
            <div>
              <p style="margin: 5px 0; font-size: 14px;">✅ Direct consultation call</p>
              <p style="margin: 5px 0; font-size: 14px;">✅ Documentation roadmap</p>
            </div>
          </div>
          <div style="background: rgba(255,255,255,0.2); padding: 15px; border-radius: 10px; margin-top: 20px;">
            <p style="margin: 0; font-size: 18px; font-weight: bold;">📱 Emergency Contact: +91 9003619777</p>
            <p style="margin: 5px 0 0 0; font-size: 14px;">Our team will contact you within 24 hours</p>
          </div>
        </div>
      </div>
    `;
    
    addMessage(summaryHtml, 'bot');
    
    setTimeout(() => {
      const finalMessage = `🎉 <strong>Thank you ${finalUserData.name}!</strong><br><br>
      Your comprehensive Germany migration profile has been created and sent to our specialized team.<br><br>
      📧 <strong>Confirmation email sent to:</strong> ${finalUserData.email}<br>
      📞 <strong>For immediate assistance:</strong> +91 9003619777<br><br>
      🌟 We're excited to help you achieve your dreams of working in Germany!`;
      
      addMessage(finalMessage, 'bot');
    }, 2000);
  };

  // =================== INPUT HANDLERS ===================

  const handleUserInput = () => {
    if (!userInput.trim() || isLoading) return;
    
    handleBackendResponse(userInput.trim());
    setUserInput('');
  };

  const handleKeyPress = (e) => {
    if (e.key === 'Enter' && !e.shiftKey) {
      e.preventDefault();
      handleUserInput();
    }
  };

  const handleOptionClick = (option) => {
    if (isLoading) return;
    handleBackendResponse(option);
  };

  const handleMultiSelectOption = (option) => {
    if (currentQuestion?.type === 'multiselect') {
      const selectedOptions = userData[currentQuestion.dataField] || [];
      const updatedOptions = selectedOptions.includes(option)
        ? selectedOptions.filter(item => item !== option)
        : [...selectedOptions, option];
      
      setUserData(prev => ({
        ...prev,
        [currentQuestion.dataField]: updatedOptions
      }));
    }
  };

  const handleMultiSelectSubmit = () => {
    const selectedOptions = userData[currentQuestion?.dataField] || [];
    handleBackendResponse(selectedOptions);
  };

  const handleFileUpload = (e) => {
    const file = e.target.files[0];
    if (file) {
      const fileName = file.name;
      handleBackendResponse(`File uploaded: ${fileName}`);
    }
    e.target.value = null;
  };

  // =================== RENDER FUNCTIONS ===================

  const renderQuestionInput = () => {
    if (!currentQuestion) return null;

    const question = currentQuestion;
    const questionType = question.inputType || question.type;
    
    if (!questionType) {
      console.error('Question missing type and inputType:', question);
      return null;
    }
    
    switch (questionType) {
      case 'text':
      case 'number':
      case 'email':
      case 'phone':
        return (
          <div className="chat-input">
            <input 
              type={questionType === 'number' ? 'number' : questionType === 'email' ? 'email' : questionType === 'phone' ? 'tel' : 'text'}
              value={userInput}
              onChange={(e) => setUserInput(e.target.value)}
              onKeyPress={handleKeyPress}
              placeholder={`Type your ${questionType === 'email' ? 'email address' : questionType === 'number' ? 'number' : questionType === 'phone' ? 'phone number' : 'answer'}...`}
              disabled={isLoading}
              style={{
                opacity: isLoading ? 0.6 : 1,
                cursor: isLoading ? 'not-allowed' : 'text'
              }}
            />
            <button 
              onClick={handleUserInput} 
              disabled={!userInput.trim() || isLoading}
              className="send-button"
            >
              {isLoading ? (
                <div className="loading-spinner"></div>
              ) : (
                <svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 24 24" fill="currentColor">
                  <path d="M2.01 21L23 12 2.01 3 2 10l15 2-15 2z"/>
                </svg>
              )}
            </button>
          </div>
        );

      case 'select':
      case 'options':
        if (!question.options || !Array.isArray(question.options)) {
          return (
            <div className="chat-input">
              <input 
                type="text"
                value={userInput}
                onChange={(e) => setUserInput(e.target.value)}
                onKeyPress={handleKeyPress}
                placeholder="Type your answer..."
                disabled={isLoading}
                style={{
                  opacity: isLoading ? 0.6 : 1,
                  cursor: isLoading ? 'not-allowed' : 'text'
                }}
              />
              <button 
                onClick={handleUserInput} 
                disabled={!userInput.trim() || isLoading}
                className="send-button"
              >
                {isLoading ? (
                  <div className="loading-spinner"></div>
                ) : (
                  <svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 24 24" fill="currentColor">
                    <path d="M2.01 21L23 12 2.01 3 2 10l15 2-15 2z"/>
                  </svg>
                )}
              </button>
            </div>
          );
        }
        
        return (
          <div className="options-container">
            {question.options.map((option, index) => (
              <button 
                key={index} 
                className="option-btn"
                onClick={() => handleOptionClick(option)}
                disabled={isLoading}
                style={{
                  opacity: isLoading ? 0.6 : 1,
                  cursor: isLoading ? 'not-allowed' : 'pointer'
                }}
              >
                {option}
              </button>
            ))}
          </div>
        );

      case 'multiselect':
        if (!question.options || !Array.isArray(question.options)) {
          return (
            <div className="multiselect-container">
              <div className="error-message" style={{color: 'red', padding: '10px'}}>
                Error: No options available for this question
              </div>
            </div>
          );
        }
        
        const selectedOptions = userData[question.dataField] || [];
        return (
          <div className="multiselect-container">
            <div className="options-container">
              {question.options.map((option, index) => (
                <button 
                  key={index} 
                  className={`option-btn ${selectedOptions.includes(option) ? 'selected' : ''}`}
                  onClick={() => handleMultiSelectOption(option)}
                  disabled={isLoading}
                  style={{
                    opacity: isLoading ? 0.6 : 1,
                    cursor: isLoading ? 'not-allowed' : 'pointer'
                  }}
                >
                  {selectedOptions.includes(option) ? '✓ ' : ''}{option}
                </button>
              ))}
            </div>
            <div className="multiselect-controls">
              <button 
                className="submit-multiselect-btn"
                onClick={handleMultiSelectSubmit}
                disabled={selectedOptions.length === 0 || isLoading}
              >
                {isLoading ? 'Processing...' : `Submit Selection (${selectedOptions.length} selected)`}
              </button>
            </div>
          </div>
        );

      case 'file':
        return (
          <div className="file-upload-container">
            <button 
              className="option-btn upload-btn" 
              onClick={() => fileInputRef.current?.click()}
              disabled={isLoading}
            >
              📄 Upload Resume
            </button>
            <button 
              className="option-btn" 
              onClick={() => handleOptionClick('No file')}
              disabled={isLoading}
            >
              Skip Upload
            </button>
          </div>
        );

      default:
        return (
          <div className="chat-input">
            <input 
              type="text"
              value={userInput}
              onChange={(e) => setUserInput(e.target.value)}
              onKeyPress={handleKeyPress}
              placeholder="Type your answer..."
              disabled={isLoading}
            />
            <button 
              onClick={handleUserInput} 
              disabled={!userInput.trim() || isLoading}
              className="send-button"
            >
              {isLoading ? (
                <div className="loading-spinner"></div>
              ) : (
                <svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 24 24" fill="currentColor">
                  <path d="M2.01 21L23 12 2.01 3 2 10l15 2-15 2z"/>
                </svg>
              )}
            </button>
          </div>
        );
    }
  };

  // =================== MAIN RENDER ===================

  return (
    <div className="chat-container">
      <div className="chat-header">
        <div className="header-content">
          <div className="company-logo">
            <span className="logo-icon">🌍</span>
            PayanaOverseas
          </div>
        </div>
      </div>
      
      <div className="chat-messages">
        {messages.map((msg, index) => (
          <div 
            key={index} 
            className={`message ${msg.sender === 'bot' ? 'bot-message' : 'user-message'}`}
            dangerouslySetInnerHTML={{ __html: msg.text }}
          />
        ))}
        
        {/* Loading indicator */}
        {isLoading && (
          <div className="loading-message">
            <div className="typing-indicator">
              <span></span>
              <span></span>
              <span></span>
            </div>
            <span className="loading-text">Processing...</span>
          </div>
        )}
        
        {/* Backend-driven question input */}
        {renderQuestionInput()}
        
        <div ref={messagesEndRef} />
      </div>
      
      <input
        type="file"
        ref={fileInputRef}
        onChange={handleFileUpload}
        accept=".pdf,.doc,.docx,.jpg,.jpeg,.png"
        style={{ display: 'none' }}
      />
    </div>
  );
};

export default ChatBot;
