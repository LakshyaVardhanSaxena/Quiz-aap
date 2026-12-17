
import React, { useState } from 'react'
import QuestionList from './QuestionList'
import './Quiz.css'
import './Result.css'

export default function Quiz() {
    const questions = [
        { question: "What is React?", options: ["CSS Framework", "React Library", "React Framework", "Testing Tool"], answer: "React Library" },
        { question: "What is 2 + 2?", options: ['3', '4', '9', '22'], answer: '4' },
        { question: "Which animal can survive even after losing most of its brain?", options: ["Dolphin", "Cockroach", "Elephant", "Monkey"], answer: "Cockroach" },
        { question: "What is the only food that never spoils?", options: ["Milk", "Rice", "Honey", "Bread"], answer: "Honey" },
        { question: "Which planet rains diamonds according to scientific predictions?", options: ["Mars", "Saturn", "Venus", "Jupiter"], answer: "Saturn" },
        { question: "What has keys but cannot open any locks?", options: ["A Map", "A Piano", "A Treasure Box", "A Door"], answer: "A Piano" },
        { question: "Which animal has three hearts?", options: ["Shark", "Octopus", "Whale", "Crocodile"], answer: "Octopus" },
        { question: "How many bones does an adult human body usually have?", options: ["206", "210", "201", "215"], answer: "206" },
        { question: "Which country has a town where the sun does not rise for several weeks in winter?", options: ["India", "Norway", "Brazil", "Egypt"], answer: "Norway" },
        { question: "What can travel around the world while staying in one corner?", options: ["A Shadow", "A Stamp", "A Clock", "A Mirror"], answer: "A Stamp" },
        { question: "Which is the only bird known to fly backwards?", options: ["Eagle", "Parrot", "Hummingbird", "Owl"], answer: "Hummingbird" },
        { question: "If you overtake the person in second place in a race, what position are you in?", options: ["First", "Second", "Third", "Fourth"], answer: "Second" },
    ]

    const [currentQuestionIndex, setCurrentQuestionIndex] = useState(0)
    const [currentAnswer, setCurrentAnswer] = useState(null)
    const [score, setScore] = useState(0)
    const [saveStatus, setSaveStatus] = useState('')
    const [isSaving, setIsSaving] = useState(false)

    const percentage = Math.round((score / questions.length) * 100)
    const wrongAnswers = questions.length - score

    const getRank = () => {
        if (percentage >= 90) return { title: 'LEGEND', icon: '👑', message: 'Absolutely brilliant! You are a quiz legend!' }
        if (percentage >= 75) return { title: 'EXPERT', icon: '🏆', message: 'Outstanding performance! You really know your stuff!' }
        if (percentage >= 50) return { title: 'PRO', icon: '⚡', message: 'Great effort! You are getting stronger!' }
        return { title: 'BEGINNER', icon: '🚀', message: 'Every expert starts somewhere. Keep learning!' }
    }

    const handleClick = (option) => {
        if (currentAnswer !== null) return

        setCurrentAnswer(option)

        if (option === questions[currentQuestionIndex].answer) {
            setScore(previousScore => previousScore + 1)
        }
    }

    const handleNextQuestion = async () => {
        if (currentQuestionIndex === questions.length - 1) {
            setIsSaving(true)
            setSaveStatus('saving')

            try {
                const response = await fetch('http://localhost:5000/save-result', {
                    method: 'POST',
                    headers: { 'Content-Type': 'application/json' },
                    body: JSON.stringify({
                        score: score,
                        total_questions: questions.length
                    })
                })

                if (!response.ok) throw new Error('Save failed')
                setSaveStatus('saved')
            } catch (error) {
                setSaveStatus('failed')
            } finally {
                setIsSaving(false)
                setCurrentQuestionIndex(questions.length)
            }

            return
        }

        setCurrentQuestionIndex(previous => previous + 1)
        setCurrentAnswer(null)
    }

    const handlePlayAgain = () => {
        setCurrentQuestionIndex(0)
        setCurrentAnswer(null)
        setScore(0)
        setSaveStatus('')
        setIsSaving(false)
    }

    if (currentQuestionIndex >= questions.length) {
        const rank = getRank()

        return (
            <div className="result-page">
                <div className="confetti">
                    {Array.from({ length: 28 }, (_, index) => (
                        <span className="confetti-piece" key={index}></span>
                    ))}
                </div>

                <div className="result-card">
                    <div className="completed-tag">✦ MISSION COMPLETED</div>

                    <div className="trophy-icon">{rank.icon}</div>

                    <p className="result-eyebrow">YOUR QUIZ JOURNEY</p>
                    <h1 className="result-heading">{rank.title}!</h1>
                    <p className="result-subheading">You've conquered the challenge.</p>

                    <div
                        className="score-ring"
                        style={{
                            background: `conic-gradient(#a78bfa ${percentage}%, #263247 ${percentage}%)`
                        }}
                    >
                        <div className="score-ring-inner">
                            <strong>{String(score).padStart(2, '0')}<span> / {questions.length}</span></strong>
                            <small>TOTAL POINTS</small>
                        </div>
                    </div>

                    <div className="accuracy-text">{percentage}% Accuracy</div>

                    <div className="result-stats">
                        <div className="stat-box correct-stat">
                            <strong>{String(score).padStart(2, '0')}</strong>
                            <small>Correct</small>
                        </div>
                        <div className="stat-box wrong-stat">
                            <strong>{String(wrongAnswers).padStart(2, '0')}</strong>
                            <small>Incorrect</small>
                        </div>
                        <div className="stat-box accuracy-stat">
                            <strong>{percentage}%</strong>
                            <small>Accuracy</small>
                        </div>
                    </div>

                    <div className="rank-box">
                        <span className="rank-icon">🏅</span>
                        <div>
                            <small>ACHIEVEMENT UNLOCKED</small>
                            <h2>Brain Challenger</h2>
                        </div>
                        <span className="rank-new">NEW</span>
                    </div>

                    <p className="motivation-text">{rank.message}</p>
                    <p className="completed-message">You completed all 12 questions!</p>

                    <div className={`save-indicator ${saveStatus}`}>
                        {saveStatus === 'saved' && '✓ Result saved to MongoDB'}
                        {saveStatus === 'failed' && '! Could not save result'}
                    </div>

                    <button className="play-again-btn" onClick={handlePlayAgain}>
                        ↻ PLAY AGAIN
                    </button>

                    <p className="result-footer">YOUR JOURNEY TO GREATNESS CONTINUES</p>
                </div>
            </div>
        )
    }

    return (
        <div>
            <QuestionList
                question={questions[currentQuestionIndex].question}
                options={questions[currentQuestionIndex].options}
                handleClick={handleClick}
                currentAnswer={currentAnswer}
            />

            <button
                disabled={currentAnswer === null || isSaving}
                className={currentAnswer === null || isSaving ? 'button-disable' : 'button'}
                onClick={handleNextQuestion}
            >
                {isSaving ? 'Saving...' : 'Next Question'}
            </button>
        </div>
    )
}
