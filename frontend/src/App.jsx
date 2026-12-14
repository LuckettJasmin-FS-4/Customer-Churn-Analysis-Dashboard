import MeepMouth from "./components/MeepMouth";


import { useState, useEffect, useRef } from "react";
import "./App.css";
import iqRobot from "./assets/meep-happy.png";
import meepBlink from "./assets/meep-blink-aligned.png";
import iqThinking from "./assets/meep-thinking.png";
import iqConcerned from "./assets/meep-concerned.png";
import CustomerTrends from "./components/CustomerTrends";
import { speakMeep, stopMeep, setMeepVolume } from "./utils/meepVoice";


function App() {
   // Track IQ's current reaction
  const [iqMood, setIqMood] = useState("happy");
  const [predictionResult, setPredictionResult] = useState(null);
const [predictedCustomer, setPredictedCustomer] = useState(null);


const [meepChatOpen, setMeepChatOpen] = useState(false);
const [meepMessage, setMeepMessage] = useState("");
const [meepMessages, setMeepMessages] = useState([]);
const [meepThinking, setMeepThinking] = useState(false);
const [meepBlinking, setMeepBlinking] = useState(false);
const [meepSpeaking, setMeepSpeaking] = useState(false);
  const [meepMouthLevel, setMeepMouthLevel] = useState(0);

const [meepVoiceEnabled, setMeepVoiceEnabled] = useState(
  () => localStorage.getItem("meepVoiceEnabled") !== "false"
);

const [meepVolume, setMeepVolumeState] = useState(() => {
  const saved = localStorage.getItem("meepVolume");
  const value = saved === null ? 45 : Number(saved);
  return Number.isFinite(value)
    ? Math.max(0, Math.min(100, value))
    : 45;
});

const meepVoiceEnabledRef = useRef(meepVoiceEnabled);

useEffect(() => {
  setMeepVolume(meepVolume / 100);
  localStorage.setItem("meepVolume", String(meepVolume));
}, [meepVolume]);

useEffect(() => {
  meepVoiceEnabledRef.current = meepVoiceEnabled;
  localStorage.setItem("meepVoiceEnabled", String(meepVoiceEnabled));

  if (!meepVoiceEnabled) {
    stopMeep();
    setMeepSpeaking(false);
  }
}, [meepVoiceEnabled]);

useEffect(() => {
  let blinkTimer;
  let reopenTimer;
  let doubleBlinkTimer;

  // Preload Meep's blinking image
  const blinkImage = new Image();
  blinkImage.src = meepBlink;

  const scheduleBlink = () => {
    const delay = 3000 + Math.random() * 4000;

    blinkTimer = setTimeout(() => {
      setMeepBlinking(true);

      reopenTimer = setTimeout(() => {
        setMeepBlinking(false);

        // 25% chance of a double blink
        if (Math.random() < 0.25) {
          doubleBlinkTimer = setTimeout(() => {
            setMeepBlinking(true);

            reopenTimer = setTimeout(() => {
              setMeepBlinking(false);
              scheduleBlink();
            }, 130);
          }, 180);
        } else {
          scheduleBlink();
        }
      }, 130);
    }, delay);
  };

  scheduleBlink();

  return () => {
    clearTimeout(blinkTimer);
    clearTimeout(reopenTimer);
    clearTimeout(doubleBlinkTimer);
  };
}, []);

const meepChatBodyRef = useRef(null);


useEffect(() => {
  if (!meepChatOpen) return;

  const chatBody = meepChatBodyRef.current;

  if (chatBody) {
    chatBody.scrollTo({
      top: chatBody.scrollHeight,
      behavior: "smooth",
    });
  }
}, [meepMessages, meepThinking, meepChatOpen]);




const resultRef = useRef(null);

  const [customer, setCustomer] = useState({
    contract_type: "Month-to-Month",
    tenure_months: 5,
    support_tickets: 4,
    satisfaction_score: 2.0,
  });

const getRetentionInsights = (customer) => {
  const insights = [];

  if (customer.support_tickets >= 3) {
    insights.push({
      concern: "Frequent Support Requests",
      recommendation:
        "Follow up on support tickets and make sure the customer's concerns are resolved.",
    });
  }

  if (customer.satisfaction_score <= 2) {
    insights.push({
      concern: "Low Customer Satisfaction",
      recommendation:
        "Reach out personally, ask for feedback, and create a plan to improve their experience.",
    });
  }

  if (customer.contract_type === "Month-to-Month") {
    insights.push({
      concern: "Flexible Contract",
      recommendation:
        "Consider offering a loyalty incentive or discussing longer-term plan options.",
    });
  }

  if (customer.tenure_months < 6) {
    insights.push({
      concern: "New Customer",
      recommendation:
        "Offer onboarding assistance and check whether the customer needs additional support.",
    });
  }

  if (insights.length === 0) {
    insights.push({
      concern: "No Common Warning Signs Detected",
      recommendation:
        "Continue providing excellent service and monitoring customer satisfaction.",
    });
  }

  return insights;
};


  const handleChange = (event) => {
    const { name, value } = event.target;

    setCustomer((previous) => ({
      ...previous,
      [name]: name === "contract_type" ? value : Number(value),
    }));
  };


const handlePredict = async (event) => {
  event.preventDefault();

  // IQ thinks while the model processes the customer
  setPredictionResult(null);
  setIqMood("thinking");

  try {
    const response = await fetch("http://127.0.0.1:8000/predict", {
      method: "POST",
      headers: {
        "Content-Type": "application/json",
      },
      body: JSON.stringify(customer),
    });

    if (!response.ok) {
      throw new Error("Prediction request failed");
    }
  
const data = await response.json();

// Let IQ finish thinking before revealing the result
await new Promise((resolve) => setTimeout(resolve, 1500));


// Reveal the prediction and update IQ together

setPredictionResult(data);
setPredictedCustomer({ ...customer });
setIqMood(data.prediction === "At Risk" ? "concerned" : "happy");


requestAnimationFrame(() => {
  requestAnimationFrame(() => {
    resultRef.current?.scrollIntoView({
      behavior: "smooth",
      block: "center",
    });
  });
});


console.log("ChurnIQ prediction:", data);

  } catch (error) {
    console.error("ChurnIQ prediction error:", error);
    setIqMood("happy");
  }
};


  return (

    <div className="dashboard">
     
<header className="dashboard-header">
  <div className="brand">
    <div className="brand-icon">✦</div>

    <div>
      <h1>ChurnIQ</h1>
      <p>Retention, reimagined.</p>
    </div>
  </div>

  <span className="dashboard-status">
    ✨ Your Retention HQ
  </span>
</header>


      <main>
        
<section className="welcome-section">
  <div>
    <p className="eyebrow">✦ YOUR RETENTION HQ</p>
    <h2>Hey there, retention hero! 👋</h2>
    <p>
      Let's turn customer insights into smarter decisions.
      Explore your numbers, spot churn risks, and help
      more customers stick around.
    </p>
  </div>

   
<div className="welcome-decoration">
  <div className="iq-assistant">
   



{meepChatOpen && (
  <div className="meep-chat-window">
    <div className="meep-chat-header">
      <span>🤖 Meep</span>
      <button
        type="button"
        onClick={() => setMeepChatOpen(false)}
        aria-label="Close Meep chat"
      >
        ✕
      </button>
    </div>

   

<div className="meep-voice-controls">
  <button
    type="button"
    className="meep-mute-button"
    aria-label={meepVoiceEnabled ? "Mute Meep" : "Unmute Meep"}
    aria-pressed={!meepVoiceEnabled}
    title={meepVoiceEnabled ? "Mute Meep" : "Unmute Meep"}
    onClick={() => setMeepVoiceEnabled((enabled) => !enabled)}
  >
    {meepVoiceEnabled ? "🔊" : "🔇"}
  </button>

  <input
    type="range"
    className="meep-volume-slider"
    min="0"
    max="100"
    step="5"
    value={meepVolume}
    disabled={!meepVoiceEnabled}
    aria-label="Meep voice volume"
    onChange={(event) =>
      setMeepVolumeState(Number(event.target.value))
    }
  />

  <span className="meep-volume-value">
    {meepVoiceEnabled ? `${meepVolume}%` : "Muted"}
  </span>
</div>

<div className="meep-chat-body" ref={meepChatBodyRef}>

  <p className="meep-welcome-message">
    Meep meep! 💜 I'm your ChurnIQ assistant!
    Ask me anything about customer retention.
  </p>

  {meepMessages.map((message, index) => (
    <div
      key={index}
      className={`meep-message ${
        message.role === "user" ? "meep-user" : "meep-assistant"
      }`}
    >
      {message.content}
    </div>
  ))}

{meepThinking && (
  <div className="meep-message meep-assistant">
    🤖 Meep is thinking... 💜
  </div>
)}

</div>


<form
  className="meep-chat-input-area"
  
onSubmit={async (event) => {
  event.preventDefault();

  const message = meepMessage.trim();
  if (!message) return;

console.log("Meep prediction context:", {
  predictedCustomer,
  predictionResult,
});


  setMeepMessages((previous) => [
    ...previous,
    { role: "user", content: message },
  ]);

  setMeepMessage("");
  setMeepThinking(true);

  try {
    const response = await fetch("http://127.0.0.1:8000/chat", {
      method: "POST",
      headers: {
        "Content-Type": "application/json",
      },
     
body: JSON.stringify({
  message: predictedCustomer && predictionResult
    ? `ChurnIQ CUSTOMER PREDICTION CONTEXT:
Contract type: ${predictedCustomer.contract_type}
Tenure: ${predictedCustomer.tenure_months} months
Support tickets: ${predictedCustomer.support_tickets}
Satisfaction score: ${predictedCustomer.satisfaction_score}/5
Predicted churn risk: ${predictionResult.churn_risk_percent}%
Prediction: ${predictionResult.prediction}

The information above comes from the latest ChurnIQ prediction.
It is a model estimate, not a confirmed outcome.
Do not claim to know the exact cause of the prediction.

USER QUESTION:
${message}`
    : message,
}),

    });

    if (!response.ok) {
      throw new Error("Meep could not connect to the API.");
    }

    const data = await response.json();

    setMeepMessages((previous) => [
      ...previous,
      { role: "assistant", content: data.response },
    ]);
    // Speak Meep's AI response
if (meepVoiceEnabledRef.current) {
  speakMeep(
    data.response,
    () => setMeepSpeaking(true),
    () => {
      setMeepSpeaking(false);
      setMeepMouthLevel(0);
    },
    (level) => setMeepMouthLevel(level)
  );
}
} catch (error) {
  console.error("Meep chat error:", error);

  setMeepMessages((previous) => [
    ...previous,
    {
      role: "assistant",
      content:
        "Meep meep! 💜 I'm having trouble connecting right now. Please try again!",
    },
  ]);
} finally {
  setMeepThinking(false);
}

}}

>
  <input
    type="text"
    value={meepMessage}
    onChange={(event) => setMeepMessage(event.target.value)}
    placeholder="Ask Meep anything..."
    aria-label="Message Meep"
  />

  <button type="submit" disabled={!meepMessage.trim()}>
    Send 💜
  </button>
</form>

  </div>
)}


<div
  className={`iq-robot meep-animation-container ${
    meepThinking || iqMood === "thinking"
      ? "meep-thinking"
      : ""
  }`}
>
  <img
    src={
      meepThinking || iqMood === "thinking"
        ? iqThinking
        : iqMood === "concerned"
          ? iqConcerned
          : meepBlinking
            ? meepBlink
            : iqRobot
    }
    alt={`Meep is feeling ${meepThinking ? "thinking" : iqMood}`}
    className="meep-body-image"
    onClick={() => setMeepChatOpen((open) => !open)}
    style={{ cursor: "pointer" }}
  />

  {meepSpeaking &&
    !meepThinking &&
    iqMood === "happy" &&
    !meepBlinking && (
      <MeepMouth level={meepMouthLevel} />
    )}

</div>


  
<p className="iq-message">
  {iqMood === "happy"
    
? predictionResult !== null && predictionResult.churn_risk_percent < 30
  ? "Yay! 🎉 This customer looks happy and loyal! Keep up the great work! 💜"
      : "Hey there! Ready to save some customers? 💜"
    : iqMood === "thinking"
      ? "Hmm... let me think about that! 🤔"
      : "Oh no! This customer might need some extra attention. Let's help them! 💜"}
</p>

    <button
      type="button"
      className="iq-test-button"
      onClick={() =>
        setIqMood(iqMood === "happy" ? "thinking" : "happy")
      }
    >
      Test Meep's Reaction
    </button>
  </div>
</div>


</section>
  <section className="metrics-grid">
          <div className="metric-card">
            <h3>Total Customers</h3>
            <p className="metric-value">1,200</p>
          </div>

          <div className="metric-card">
            <h3>Churned Customers</h3>
            <p className="metric-value">511</p>
          </div>

          <div className="metric-card">
            <h3>Churn Rate</h3>
            <p className="metric-value">42.58%</p>
          </div>

          <div className="metric-card">
            <h3>Model Recall</h3>
            <p className="metric-value">84.31%</p>
          </div>
        </section>

<CustomerTrends />

<section className="prediction-section">
  <h2>Customer Churn Prediction</h2>
  <p>
    Enter customer information to assess churn risk.
  </p>

  
<form className="prediction-form" onSubmit={handlePredict}>

    <label>
      Contract Type
      <select
        name="contract_type"
        value={customer.contract_type}
        onChange={handleChange}
      >
        <option value="Month-to-Month">Month-to-Month</option>
        <option value="One Year">One Year</option>
        <option value="Two Year">Two Year</option>
      </select>
    </label>

    <label>
      Tenure (Months)
      <input
        type="number"
        name="tenure_months"
        min="0"
        value={customer.tenure_months}
        onChange={handleChange}
      />
    </label>

    <label>
      Support Tickets
      <input
        type="number"
        name="support_tickets"
        min="0"
        value={customer.support_tickets}
        onChange={handleChange}
      />
    </label>

    <label>
      Satisfaction Score (0–5)
      <input
        type="number"
        name="satisfaction_score"
        min="0"
        max="5"
        step="0.1"
        value={customer.satisfaction_score}
        onChange={handleChange}
      />
    </label>

    <button type="submit" className="predict-button">
      Predict Churn Risk
    </button>
  </form>

{predictionResult && (
  
<div ref={resultRef} className="prediction-result">

    <h3>🤖 Meep's Churn Analysis</h3>

<p>
  <strong>Churn Probability:</strong>{" "}
  {predictionResult.churn_risk_percent}%
</p>

<div className="risk-meter">
  <div className="risk-meter-track">
    <div
      className={`risk-meter-fill ${
        predictionResult.churn_risk_percent >= 30
          ? "high-risk"
          : "low-risk"
      }`}
      style={{
        width: `${predictionResult.churn_risk_percent}%`,
      }}
    />
  </div>
  <div className="risk-meter-labels">
    <span>0% · Low Risk</span>
    <span>100% · High Risk</span>
  </div>
</div>


    <p>
      <strong>Prediction:</strong>{" "}
      {predictionResult.prediction}
    </p>

    <p>
      <strong>Risk Threshold:</strong>{" "}
      {Math.round(predictionResult.threshold * 100)}%
    </p>
  </div>
)}

</section>

      </main>
    </div>
  );
}

export default App;
