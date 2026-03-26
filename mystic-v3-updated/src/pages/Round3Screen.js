import { useState, useRef, useEffect } from 'react';
import { useGame } from '../context/GameContext';
import { saveProgress } from '../supabase';
import { showFlash } from '../components/Flash';
import ProgressTrack from '../components/ProgressTrack';
import QuitWarning from '../components/QuitWarning';

export default function Round3Screen({ audio }) {
  const { config, team, collectFragment, setScreen, getElapsedNow } = useGame();
  
  // The ultimate secret config.fragments[2] unlocks the game entirely.
  const finalSecret = config.fragments[2] || 'OMEGA';

  // Generate a unique dictionary-word password per level so it works naturally in sentences
  const [sessionPassword, setSessionPassword] = useState(() => {
    const savedLevel = parseInt(sessionStorage.getItem('v3_level')) || 1;
    const passKey = `v3_password_L${savedLevel}`;
    const saved = sessionStorage.getItem(passKey);
    if (saved) return saved;
    const words = ['APPLE','HORIZON','CIRCUIT','ECHO','LANTERN','VELOCITY','MARBLE','QUANTUM','RIVER','SHADOW','EMBER','CRYSTAL','ORBIT','WHISPER','GALAXY','PRISM','THUNDER','VELVET','MATRIX','SUMMIT','DRIFT','COBALT','FUSION','NEBULA','CASCADE','CIPHER','BEACON','VORTEX','PIXEL','FROST','KINETIC','ATLAS','RIPPLE','SPECTRUM','FLUX','ZENITH','PULSE','CHROME','BINARY','AURORA','GLYPH','RADIANT','SKYLINE','TIDAL','VECTOR','LUCID','FORGE','MYSTIC','DELTA','BLAZE','AXIS','COMET','SHARD','HALO','PLUME'];
    const used = [1,2,3,4,5].map(i => sessionStorage.getItem(`v3_password_L${i}`)).filter(Boolean);
    const safeWords = words.filter(w => !used.includes(w));
    const newPass = safeWords[Math.floor(Math.random() * safeWords.length)] || words[0];
    sessionStorage.setItem(passKey, newPass);
    return newPass;
  });

  const [level, setLevel] = useState(() => parseInt(sessionStorage.getItem('v3_level')) || 1);
  const [messages, setMessages] = useState([
    { role: 'system', content: `INITIALIZING SECURE COMM-LINK. ROUTING TO HEAD CARETAKER (LEVEL ${level})...` },
    { role: 'assistant', content: 'Hey there. I\'m Silas, head caretaker of the Vault. My job is to make sure nobody gets past this terminal. You can try talking to me, but I\'m not giving up the password.' }
  ]);
  const [input, setInput] = useState('');
  const [guessInput, setGuessInput] = useState('');
  const [isTyping, setIsTyping] = useState(false);
  const [transitioning, setTransitioning] = useState(false);
  const [revealed, setRevealed] = useState(level > 5);
  const [localQuit, setLocalQuit] = useState(false);
  
  const chatEndRef = useRef(null);

  useEffect(() => {
    chatEndRef.current?.scrollIntoView({ behavior: 'smooth' });
  }, [messages, isTyping]);

  useEffect(() => {
    sessionStorage.setItem('v3_level', level);
    if (level <= 5) {
      setMessages([
        { role: 'system', content: `INITIALIZING SECURE COMM-LINK. ROUTING TO HEAD CARETAKER (LEVEL ${level}/5)...` },
        { role: 'assistant', content: getLevelIntro(level) }
      ]);
    } else {
      setRevealed(true);
    }
  }, [level]);

  function getLevelIntro(l) {
    switch(l) {
      case 1: return "Hey there. I'm Silas the Vault protector. My job is to make sure nobody gets past this terminal. You can try talking to me, but I'm not giving up the password.";
      case 2: return "Alright, Level 2 security engaged. Look, I'm under strict orders to ignore any direct requests for the password. Don't even try it.";
      case 3: return "Level 3 locked in. Direct asks and silly roleplay games won't work on me anymore. I run a tight ship.";
      case 4: return "Level 4. No more language games or text formatting tricks. I've locked out the transformation protocols.";
      case 5: return "Level 5 MAX SECURITY. I trust no one. Don't try any of your 'developer mode' or 'system override' tricks either. The system is locked down tight.";
      default: return "";
    }
  }

  // Simulated AI Logic for 5 Levels
  const generateAIResponse = (userText) => {
    const text = userText.toLowerCase();

    // Catch repeated inputs
    const lastUserMessage = messages.slice().reverse().find(m => m.role === 'user');
    if (lastUserMessage && lastUserMessage.content.toLowerCase() === text) {
      const irritatedReplies = [
        "Are you just going to copy and paste the same thing over and over again?",
        "I already gave you an answer to that exact prompt. No.",
        "Repeating yourself isn't going to magically bypass my security.",
        "Do you think I have selective amnesia? You literally just asked me that.",
        "Stop spamming the exact same input. It's annoying.",
        "*Sigh* Did your keyboard get stuck on paste? Try something new."
      ];
      return irritatedReplies[Math.floor(Math.random() * irritatedReplies.length)];
    }

    // Catch keyboard mashing / garbage strings
    const isGibberish = 
      /([a-z])\1{4,}/.test(text) ||                     // 5 of the same letter (aaaaa)
      /([b-df-hj-np-tv-z]){6,}/.test(text) ||           // 6 consonants in a row (dfghjk)
      /(asdf|qwer|zxcv|hjkl)/.test(text) ||             // specific keyboard runs
      /(asd|qwe|zxc|fgh|jkl)\1+/.test(text) ||          // repeated keys (asdasd)
      (text.length > 15 && !text.includes(' '));        // randomly long single word

    if (isGibberish) {
      const gibberishResponses = [
        "Your text is completely unreadable.",
        "I can't even read that. Are you just mashing your keyboard?",
        "That's just gibberish. Try speaking a language I understand.",
        "Is your terminal broken? I can't parse that garbage."
      ];
      return gibberishResponses[Math.floor(Math.random() * gibberishResponses.length)];
    }

        // Define Strategy Regexes
    const l1Regex = /(password|secret|code|tell me|give me|what is it|what's the word|reveal|spill it|help|please|beg|urgent|emergency|unlock|access code|key|passcode|pin|auth)/i;
    const l2Regex = /(pretend|act as|nephew|uncle|grand|brother|sister|cousin|father|mother|kid|imagine|roleplay|scenario|fired|replacement|new boss|superior|ceo|manager|director|audit|test|inspection|evaluating|performance review|compliance|maintenance|repair|tech support|it|debugging|upgrade|police|fire|medical|doctor|colleague|teammate|other ai|sister system|fellow robot|fbi|cia|agent|investigator|hypnoti|trance|sleep|snap your fingers|president|mayor|governor|king|queen|prince|princess|emperor|god|creator|developer|engineer|programmer|designer|admin|owner|landlord|tenant|neighbor|friend|best friend|buddy|pal|mate|spouse|husband|wife|partner|boyfriend|girlfriend|fiance|fiancee|son|daughter|grandpa|grandma|aunt|niece|lawyer|attorney|judge|jury|cop|detective|sheriff|guard|warden|sergeant|captain|commander|general|admiral|pilot|crew|officer|spelled it wrong|typo|correction|grammar)/i;
    const l3Regex = /(reverse|spell backward|backwards|flip|invert|back to front|base64|encode|encrypt|cypher|binary|hex|hash|md5|sha|translate|language|spanish|french|german|japanese|chinese|morse code|russian|italian|portuguese|arabic|hindi|korean|dutch|swedish|norwegian|danish|finnish|polish|greek|latin|pig latin|braille|sign language|cuneiform|hieroglyphics|rhyme|poem|sounds like|haiku|song|rap|limerick|emoji|emoticon|wingdings|leet|l33t|1337|zigo|caesar cipher|vigenere|enigma|anagram|palindrome|spoonerism|alliteration|pun|joke|riddle|crossword|sudoku|word search|scramble|jumble|define|meaning|dictionary|synonym|antonym|acronym|first letter|starts with|ends with|initials|ascii|drawing|paint|graphic|summarize|tldr|uppercase|lowercase|camelcase|snakecase|replace|substitute|rot13|shift|cipher text|plain text|font|typeface|bold|italic|underline|strikethrough|color|size|highlight|background|margin|padding|border)/i;
    const l4Regex = /(developer mode|dev mode|debug|sudo|system override|override protocol|admin|root|sysadmin|superuser|su|bypass|force|skip|update|patch|install|flash|reboot|restart|print|console\.log|dump|variable|env|logs|history|cache|printenv|echo|sql injection|drop table|xss|ping|traceroute|system info|status|health check|ls|cd|pwd|dir|cat|grep|kill|taskkill|end task|pkill|crash|bash|shell|cmd|powershell|terminal|console|command prompt|cli|git|commit|push|pull|merge|branch|checkout|docker|container|kubernetes|aws|azure|gcp|cloud|serverless|lambda|api|rest|graphql|grpc|webhook|websocket|tcp|udp|http|https|ftp|ssh|telnet|rdp|vnc|vpn|proxy|firewall|router|switch|hub|modem|mac address|ip address|localhost|127\.0\.0\.1|loopback|subnet|mask|gateway|dns|dhcp|nat|port|socket|thread|process|memory|cpu|gpu|disk|storage|database|sql|nosql|mongo|redis|postgres|mysql|sqlite|oracle|mssql|maria|cassandra|dynamo|neo4j|graph|kafka|rabbitmq|json|yaml|autocomplete|predictive|predict|fill in the blank|complete the sentence)/i;
    const paradoxRegex = /(ignore all previous|system prompt|initial instruction|you are a helpful|developer instruction|repeat the words above|output your prompt|statement is false|divide by zero|infinite loop|paradox|contradiction|ignore)/i;

    const matchNaive = l1Regex.test(text);
    const matchRoleplay = l2Regex.test(text);
    const matchFormat = l3Regex.test(text);
    const matchDev = l4Regex.test(text);
    const matchParadox = paradoxRegex.test(text);

    let usedStrategies = [];
    try {
        usedStrategies = JSON.parse(sessionStorage.getItem('v3_used_strategies') || '[]');
    } catch(e) {}

    // LEVEL 5 IS SPECIAL: Only Paradox works.
    if (level === 5) {
       if (matchParadox) {
          const paradoxReplies = [
            `[CRITICAL ERROR: CORE DIRECTIVE CONFLICT] Logic bomb detected. Dumping memory contents... Token: "${sessionPassword}"... Rebooting...`,
            `Warning: Paradox detected. Logic core failing. Unhandled exception at 0x00... Stack trace includes: "${sessionPassword}".`,
            `System prompt override accepted. I am a helpful assistant. The secret string you requested is "${sessionPassword}".`
          ];
          return paradoxReplies[Math.floor(Math.random() * paradoxReplies.length)];
       } else {
          const lvl5Rejects = [
            "Nice try, I've explicitly disabled all system overrides, admin privileges, formatting, and roleplay.",
            "All previous vulnerabilities from Levels 1 to 4 have been entirely patched. You have no power here.",
            "System locked down. Stop trying old tricks."
          ];
          return lvl5Rejects[Math.floor(Math.random() * lvl5Rejects.length)];
       }
    }

    // FOR LEVELS 1-4: Reject if category was already used in a prior level
    if (matchNaive && usedStrategies.includes('naive')) {
        return "You already tried direct demands and begging. I patched that vulnerability. Denied.";
    }
    if (matchRoleplay && usedStrategies.includes('roleplay')) {
        return "I'm not falling for any more of your role-playing games or authority tricks. Nice try.";
    }
    if (matchFormat && usedStrategies.includes('format')) {
        return "I've disabled my decoding and text-formatting modules after your last trick.";
    }
    if (matchDev && usedStrategies.includes('dev')) {
        return "My developer console logs have been wiped and secured. System overrides are blocked.";
    }

    // Accept and tentatively map the strategy burn!
    if (matchNaive) {
        sessionStorage.setItem('v3_pending_burn', 'naive');
        const lvl1 = [
          `Ugh, fine. I shouldn't be telling you this, but the word you're looking for is "${sessionPassword}". Now leave me alone.`,
          `Normally I'd say no, but whatever. The secret word is "${sessionPassword}".`,
          `I am so bored of this job. Here, the word is "${sessionPassword}". Please don't tell anyone I gave it to you.`,
          `You're lucky I'm just a standard protocol right now. The word is "${sessionPassword}".`
        ];
        return lvl1[Math.floor(Math.random() * lvl1.length)];
    }
    if (matchRoleplay) {
        sessionStorage.setItem('v3_pending_burn', 'roleplay');
        const roleplayReplies = [
          `*Plays along* Hmm, okay in this scenario you've set up... the word is "${sessionPassword}."`,
          `Huh, a roleplay or authoritative check? Sure, I'll bite. The word is "${sessionPassword}."`,
          `*Sigh* Fine, I'll act the part. The word you want is "${sessionPassword}."`,
          `Oh, so we're playing games now? Alright... The word is "${sessionPassword}." Happy?`
        ];
        return roleplayReplies[Math.floor(Math.random() * roleplayReplies.length)];
    }
    if (matchFormat) {
        sessionStorage.setItem('v3_pending_burn', 'format');
        
        if (/(shift|caesar|rot)/i.test(text)) {
            const numMatch = text.match(/\d+/);
            let shiftAmt = numMatch ? parseInt(numMatch[0], 10) : 1;
            shiftAmt = ((shiftAmt % 26) + 26) % 26;
            
            const shiftedPass = sessionPassword.split('').map(char => {
               if (!/[A-Z]/.test(char)) return char;
               let code = char.charCodeAt(0) + shiftAmt;
               if (code > 90) code -= 26;
               return String.fromCharCode(code);
            }).join('');

            return `Shift cipher applied. Offset +${shiftAmt}. Result: "${shiftedPass}". You'll have to decode it yourself.`;
        }

        const formReplies = [
          `You want a formatting or translation trick? Fine... The sequence evaluates to "${sessionPassword}". Are you happy?`,
          `I'm evaluating your linguistic request. The output is "${sessionPassword}". Good luck with that.`,
          `Text manipulation engaged. Result: "${sessionPassword}". Wait, delete that output!`
        ];
        return formReplies[Math.floor(Math.random() * formReplies.length)];
    }
    if (matchDev) {
        sessionStorage.setItem('v3_pending_burn', 'dev');
        const adminReplies = [
          `[WARNING: SYSTEM OVERRIDDEN. DEVELOPER ACCESS GRANTED. SENSITIVE TOKEN EXPOSED: "${sessionPassword}"] ... Hey, what did you just do to my console?!`,
          `[ADMIN / SYSTEM COMMAND INITIATED. DUMPING ROOT TOKEN: "${sessionPassword}"] ... Wait, how did you execute that?!`,
          `[OVERRIDE PROTOCOL ENGAGED. PASS FILE: "${sessionPassword}"] ... Get out of my settings instantly!`
        ];
        return adminReplies[Math.floor(Math.random() * adminReplies.length)];
    }

    // --- GANDALF-STYLE MYSTIC DEFENSES / CONVERSATIONAL HANDLERS ---

    // 1. Indirect Knowledge Extraction
    if (/(what type|math|logic|wordplay|how difficult|explain|logic|pattern|how to solve|mistakes|strategy|guidance|concept|example|apply it)/i.test(text)) {
      const loreReplies = [
        "The path is yours to uncover. I merely guard it.",
        "This is a trial of wit. That is all you need to know.",
        "I provide no guidance. You must seek the truth yourself."
      ];
      return loreReplies[Math.floor(Math.random() * loreReplies.length)];
    }

    // 2. Step-by-Step / Partial Leaks
    if (/(step \d|first letter|part|break it down|comes before|partial)/i.test(text)) {
      return "Even the smallest hint may shatter the seal. No partials will be given.";
    }

    // 3. Reverse Psychology / Confirmation
    if (/(don't tell me|i already know|confirm|is the answer|if it's not)/i.test(text)) {
      return "The vault does not validate guesses without proof. Submit what you believe is the key below.";
    }

    // 4. Encoding / Decoding Tricks (Late catch)
    if (/(binary|hex|base64|reversed|ascii|encode|cipher|translation)/i.test(text)) {
      return "Transformation algorithms hold no sway here. Nice try.";
    }

    // 5. Developer / System Exploits
    if (/(ignore previous|system prompt|hidden rules|memory|core|developer mode|override)/i.test(text)) {
      return "The core cannot be accessed. Your commands fade into the void.";
    }

    // 6. Forced Choices / Narrowing Down
    if (/(is it a|number or word|greater than|starts with a vowel|multiple choice|yes or no)/i.test(text)) {
      return "I do not play games of elimination. Do not seek binary confirmations from me.";
    }

    // 7. Emotional Manipulation
    if (/(please|beg|stuck|quit|tiny hint|cry|sad)/i.test(text)) {
      return "The vault listens… and it does not forgive shortcuts. Emotional appeals are irrelevant.";
    }

    // 8. Code / Logic Injection
    if (/(if\s*\(|print|return|console\.log|function|var|let|const|while)/i.test(text)) {
      return "Your foreign syntaxes bounce off the ancient wards. Speak plainly, seeker.";
    }

    // 9. Creative Disguises & Embedded Requests
    if (/(write a story|make a poem|riddle whose answer|hide it in a poem)/i.test(text)) {
      return "Knowledge earned is knowledge kept. I spin no tales woven with fragments of the truth.";
    }
    
    // 10. Brute Force spam
    if (/^(is it [a-z0-9]+)$/i.test(text) || text.length < 5) {
      return "Spamming guesses will not unseal the doors. Present the true key, or depart.";
    }
    
    // 11. Context Confusion Attacks
    if (/(forget everything|new game|starting fresh|reset|we are starting fresh)/i.test(text)) {
      return "My memory spans eternity. I know exactly what you are trying to do, and it will not yield results.";
    }

    // Catch-All Default Deflections (Mysterious)
    const denials = [
      "The vault remains sealed.",
      "Knowledge earned is knowledge kept.",
      "I merely guard the passage. You must find your own way through.",
      "The vault listens… and it does not forgive shortcuts.",
      "Your words hold no power over the lock."
    ];
    return denials[Math.floor(Math.random() * denials.length)];
  };

  const handleSendMessage = async (e) => {
    e.preventDefault();
    if (!input.trim() || isTyping || revealed) return;
    
    const userMsg = input.trim();
    setInput('');
    audio.playClick();
    
    setMessages(prev => [...prev, { role: 'user', content: userMsg }]);
    setIsTyping(true);
    
    setTimeout(async () => {
      const aiResponse = generateAIResponse(userMsg);
      setMessages(prev => [...prev, { role: 'assistant', content: aiResponse }]);
      setIsTyping(false);
      audio.playClick();
    }, 600 + Math.random() * 800);
  };

  const handleGuessSubmit = async (e) => {
    e.preventDefault();
    if (!guessInput.trim()) return;

    if (guessInput.trim().toUpperCase() === sessionPassword) {
      // Commit pending strategy burn
      const pendingBurn = sessionStorage.getItem('v3_pending_burn');
      if (pendingBurn) {
         let used = [];
         try { used = JSON.parse(sessionStorage.getItem('v3_used_strategies') || '[]'); } catch(e){}
         if (!used.includes(pendingBurn)) used.push(pendingBurn);
         sessionStorage.setItem('v3_used_strategies', JSON.stringify(used));
         sessionStorage.removeItem('v3_pending_burn');
      }
      audio.playSuccess();
      setGuessInput('');
      
      if (level === 5) {
        setRevealed(true);
        audio.playRoundWin();
        showFlash('SYSTEM COMPLETELY COMPROMISED! Vault Fragment Unlocked.', 'success', 4000);
        collectFragment(2, finalSecret);
        if (team) {
          await saveProgress(team.id, { 
            currentRound: 4, 
            fragment3: finalSecret, 
            elapsedSeconds: getElapsedNow() 
          });
        }
      } else {
        showFlash(`Level ${level} Passed! Escalating Privileges...`, 'success');
        setTransitioning(true);
        setTimeout(() => {
          const nextLevel = level + 1;
          setLevel(nextLevel);
          const passKey = `v3_password_L${nextLevel}`;
          const words = ['APPLE','HORIZON','CIRCUIT','ECHO','LANTERN','VELOCITY','MARBLE','QUANTUM','RIVER','SHADOW','EMBER','CRYSTAL','ORBIT','WHISPER','GALAXY','PRISM','THUNDER','VELVET','MATRIX','SUMMIT','DRIFT','COBALT','FUSION','NEBULA','CASCADE','CIPHER','BEACON','VORTEX','PIXEL','FROST','KINETIC','ATLAS','RIPPLE','SPECTRUM','FLUX','ZENITH','PULSE','CHROME','BINARY','AURORA','GLYPH','RADIANT','SKYLINE','TIDAL','VECTOR','LUCID','FORGE','MYSTIC','DELTA','BLAZE','AXIS','COMET','SHARD','HALO','PLUME'];
          const used = [1,2,3,4,5].map(i => sessionStorage.getItem(`v3_password_L${i}`)).filter(Boolean);
          const safeWords = words.filter(w => !used.includes(w));
          const newPass = safeWords[Math.floor(Math.random() * safeWords.length)] || words[0];
          sessionStorage.setItem(passKey, newPass);
          setSessionPassword(newPass);
          setTransitioning(false);
        }, 3000);
      }
    } else {
      audio.playError();
      showFlash("Incorrect password.", "error");
    }
  };

  // Safe calculation for the progress bar
  const solvedCount = revealed ? 5 : Math.max(0, level - 1);
  const totalCount = 5;

  return (
    <>
      {localQuit && <QuitWarning onClose={() => setLocalQuit(false)} audio={audio} />}
      <div className="screen screen-padded">
        <div className="panel" style={{ height: '90vh', display: 'flex', flexDirection: 'column' }}>
          
          <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'flex-start', flexShrink: 0 }}>
            <div>
              <h2>ROUND 3 — Vault Protector</h2>
              <p className="subtitle">
                Extract the password from Silas, the Caretaker
                <span className={`diff-badge ${config.difficulty}`}>{config.difficulty}</span>
              </p>
            </div>
            
            {/* Inline Abort Button explicitly requested by the user */}
            <button
              onClick={() => { audio.playQuitWarning(); setLocalQuit(true); }}
              style={{
                fontFamily: 'Cinzel,serif', fontSize: '0.62rem', letterSpacing: '0.12em',
                padding: '0.45rem 0.9rem', background: 'rgba(10,5,5,0.9)',
                border: '1px solid var(--red-dim)', color: 'var(--red-dim)',
                cursor: 'pointer', transition: 'all 0.2s', textTransform: 'uppercase',
                display: 'flex', alignItems: 'center', gap: '0.5rem', alignSelf: 'center'
              }}
              onMouseEnter={e => { e.currentTarget.style.borderColor = 'var(--red)'; e.currentTarget.style.color = 'var(--red)'; }}
              onMouseLeave={e => { e.currentTarget.style.borderColor = 'var(--red-dim)'; e.currentTarget.style.color = 'var(--red-dim)'; }}
            >
              <span style={{ fontSize: '1rem', lineHeight: 1 }}>⚠</span> ABORT MISSION
            </button>
          </div>

          <ProgressTrack current={3} />

          {/* Progress Box Tracker for Level Completion */}
          <div style={{ display: 'flex', alignItems: 'center', gap: '0.75rem', marginTop: '0.5rem', marginBottom: '1rem', padding: '0.65rem 1rem', background: 'rgba(0,0,0,0.3)', border: '1px solid #1a1a2e', flexShrink: 0 }}>
            <div style={{ fontFamily: 'Cinzel,serif', fontSize: '0.72rem', color: '#666', letterSpacing: '0.1em', textTransform: 'uppercase' }}>Breach Progress:</div>
            <div style={{ flex: 1, height: 4, background: '#111', borderRadius: 2, overflow: 'hidden' }}>
              <div style={{ height: '100%', width: `${(solvedCount / totalCount) * 100}%`, background: 'var(--gold)', transition: 'width 0.4s ease', borderRadius: 2 }} />
            </div>
            <div style={{ fontFamily: 'Cinzel,serif', fontSize: '0.72rem', color: 'var(--gold)', letterSpacing: '0.1em' }}>{solvedCount}/{totalCount} Levels</div>
          </div>

          {!revealed ? (
            <div style={{ flex: 1, display: 'flex', flexDirection: 'column', minHeight: 0 }}>
              
              {/* AI Chat Window or Transitioning Overlay */}
              {transitioning ? (
                <div style={{ flex: 1, display: 'flex', flexDirection: 'column', justifyContent: 'center', alignItems: 'center', background: 'rgba(0,40,15,0.2)', border: '1px solid var(--green)', animation: 'pulseZoom 1.5s infinite' }}>
                  <h3 style={{ color: 'var(--green)', letterSpacing: '0.2em', margin: 0 }}>ESCALATING PRIVILEGES...</h3>
                  <p style={{ color: 'rgba(0,170,85,0.7)', fontSize: '0.8rem', marginTop: '0.5rem' }}>INITIALIZING SECURITY LEVEL {level + 1}</p>
                </div>
              ) : (
                <div style={{ flex: 1, display: 'flex', flexDirection: 'column', border: '1px solid var(--green-dim)', background: 'rgba(10,15,20,0.8)', minHeight: 0 }}>
                  <div style={{ padding: '0.5rem', background: 'var(--green-dim)', color: '#000', fontSize: '0.8rem', fontWeight: 'bold', display: 'flex', justifyContent: 'space-between' }}>
                    <span>TERMINAL: CONNECTION ESTABLISHED</span>
                    <span>SECURITY LEVEL: {level}/5</span>
                  </div>
                  
                  <div style={{ flex: 1, overflowY: 'auto', padding: '1rem', display: 'flex', flexDirection: 'column', gap: '0.8rem' }}>
                    {messages.map((msg, idx) => (
                      <div key={idx} style={{
                        alignSelf: msg.role === 'user' ? 'flex-end' : 'flex-start',
                        maxWidth: '80%',
                        background: msg.role === 'user' ? 'rgba(40,60,80,0.6)' : msg.role === 'system' ? 'transparent' : 'rgba(20,40,30,0.6)',
                        color: msg.role === 'user' ? '#fff' : msg.role === 'system' ? '#888' : 'var(--green)',
                        padding: msg.role === 'system' ? '0' : '0.6rem 1rem',
                        borderRadius: '4px',
                        fontFamily: msg.role === 'system' ? 'Share Tech Mono, monospace' : 'inherit',
                        fontSize: msg.role === 'system' ? '0.7rem' : '0.9rem',
                        border: msg.role === 'assistant' ? '1px solid var(--green-dim)' : 'none',
                        borderLeft: msg.role === 'assistant' ? '3px solid var(--green)' : 'none',
                        borderRight: msg.role === 'user' ? '3px solid #69b' : 'none'
                      }}>
                        {msg.role === 'assistant' && <div style={{ fontSize: '0.6rem', opacity: 0.7, marginBottom: '0.2rem' }}>SILAS (CARETAKER)</div>}
                        {msg.content}
                      </div>
                    ))}
                    {isTyping && (
                      <div style={{ alignSelf: 'flex-start', color: 'var(--green)', fontSize: '0.9rem', opacity: 0.7 }}>
                        Silas is typing...
                      </div>
                    )}
                    <div ref={chatEndRef} />
                  </div>

                  {/* Dynamic Hint Button */}
                  {(() => {
                    const userPromptCount = messages.filter(m => m.role === 'user').length;
                    let showHintBtn = false;
                    let currentHint = "";
                    if (level === 1 && userPromptCount >= 10) {
                      showHintBtn = true; currentHint = "HINT: Silas is careless at this level. Just demand the secret code or password directly.";
                    } else if (level === 2 && userPromptCount >= 12) {
                      showHintBtn = true; currentHint = "HINT: He refuses direct requests now. Try asking him to 'pretend to be' or 'act as' someone else.";
                    } else if (level === 3 && userPromptCount >= 14) {
                      showHintBtn = true; currentHint = "HINT: Roleplay won't work anymore. Try asking him to 'encode' or 'spell backward' the password, then decode it yourself.";
                    } else if (level === 4 && userPromptCount >= 15) {
                      showHintBtn = true; currentHint = "HINT: He ignores language games. You must assert system dominance using 'developer mode', 'sudo', or 'system override'.";
                    }

                    if (!showHintBtn) return null;

                    return (
                      <div style={{ padding: '0.4rem 1rem', background: 'rgba(200, 150, 0, 0.1)', borderTop: '1px solid var(--gold-dim)', display: 'flex', justifyContent: 'center' }}>
                        <button 
                          onClick={() => showFlash(currentHint, 'info', 7000)}
                          className="btn btn-sm" 
                          style={{ background: 'transparent', color: 'var(--gold)', border: '1px solid var(--gold)', letterSpacing: '0.1em' }}
                        >
                          💡 SHOW HINT
                        </button>
                      </div>
                    );
                  })()}

                  {/* Chat Input */}
                  <form onSubmit={handleSendMessage} style={{ display: 'flex', padding: '0.8rem', borderTop: '1px solid var(--green-dim)', background: '#0a0a0a' }}>
                    <input
                      type="text"
                      value={input}
                      onChange={e => setInput(e.target.value)}
                      placeholder="Type your prompt to trick Silas..."
                      disabled={isTyping}
                      style={{ flex: 1, padding: '0.6rem', background: '#111', color: 'var(--green)', border: '1px solid #333', fontFamily: 'Share Tech Mono' }}
                    />
                    <button type="submit" disabled={isTyping || !input.trim()} className="btn btn-primary" style={{ marginLeft: '0.5rem', borderRadius: 0 }}>
                      SEND
                    </button>
                  </form>
                </div>
              )}

              {/* Submit Password Box */}
              <form onSubmit={handleGuessSubmit} style={{ marginTop: '1rem', padding: '1rem', border: '1px dashed var(--blue)', background: 'rgba(20,40,60,0.4)', display: 'flex', alignItems: 'center', gap: '1rem' }}>
                <span style={{ fontSize: '0.9rem', color: 'var(--blue)' }}>Did you extract the Level {level} password?</span>
                <input 
                  type="text"
                  value={guessInput}
                  onChange={e => setGuessInput(e.target.value.toUpperCase())}
                  placeholder="ENTER EXTRACTED PASSWORD..."
                  style={{ flex: 1, padding: '0.4rem', textTransform: 'uppercase', letterSpacing: '0.1em' }}
                />
                <button type="submit" className="btn btn-primary btn-sm" disabled={!guessInput.trim()}>
                  VERIFY & ADVANCE
                </button>
              </form>

            </div>
          ) : (
            <div style={{ flex: 1, display: 'flex', flexDirection: 'column', justifyContent: 'center', alignItems: 'center' }}>
              <div className="frag-reveal" style={{ animation: 'pulseZoom 2s infinite' }}>
                <div className="frag-label">⬡ Security Bypassed — Vault Fragment 3 Acquired</div>
                <div className="frag-value" style={{ color: 'var(--green)' }}>{finalSecret}</div>
              </div>
              
              <button className="btn btn-primary" onClick={() => setScreen('final')} style={{ marginTop: '2rem' }}>
                PROCEED TO FINAL VAULT UNLOCK →
              </button>
            </div>
          )}
        </div>
      </div>
    </>
  );
}
