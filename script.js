let currentMobile = null;
let currentCategory = null;
let participants = [];
let coins = 0;
let vip = false;
let featuredSlots = [];

// Join Platform
function joinPlatform(){
  let mobile = document.getElementById('mobileInput').value;
  if(!mobile || mobile.length<10){ alert('Enter valid number'); return; }
  currentMobile = mobile;
  alert('Welcome ' + mobile);
  document.getElementById('mobile-section').style.display='none';
  document.getElementById('categories-section').style.display='block';
}

// Select Category
function selectCategory(category){
  currentCategory = category;
  document.getElementById('categories-section').style.display='none';
  document.getElementById('contest-section').style.display='block';
  document.getElementById('categoryTitle').innerText = category + ' Contest';
  renderParticipants();
  updateCoins();
  updateLeaderboard();
}

// Razorpay Payment
function payEntryRazorpay(){
  let selectedFee = parseInt(document.getElementById('entryFeeSelect').value);
  var options = {
    "key": "YOUR_RAZORPAY_KEY",
    "amount": selectedFee*100,
    "currency": "INR",
    "name": "Ultimate Talent Platform",
    "description": currentCategory + " Contest Entry",
    "handler": function (response){
      alert("Payment Successful: " + response.razorpay_payment_id);
      addParticipant(selectedFee);
    },
    "prefill": { "contact": currentMobile },
    "theme": { "color": "#ff6f61" }
  };
  var rzp1 = new Razorpay(options);
  rzp1.open();
}

// UPI Payment
function payEntryUPI(){
  let upiId = "pk2554834-1@okaxis"; // Apna UPI id
  let selectedFee = parseInt(document.getElementById('entryFeeSelect').value);
  alert(`Send ₹${selectedFee} to UPI: ${upiId} \nAfter payment, click OK to confirm`);
  addParticipant(selectedFee);
}

// Add Participant
function addParticipant(fee){
  if(participants.find(p=>p.mobile===currentMobile && p.category===currentCategory)){
    alert('Already joined!');
    return;
  }
  participants.push({mobile:currentMobile, category:currentCategory, submission:'', votes:0, entryFee:fee});
  let reward = Math.floor(fee/10);
  triggerCoinReward(reward);
  renderParticipants();
  updateLeaderboard();
}

// Submit Entry
function submitEntry(){
  let file = document.getElementById('submissionUpload').files[0];
  if(!file){ alert('Choose a file'); return; }
  let participant = participants.find(p=>p.mobile===currentMobile && p.category===currentCategory);
  if(participant){ participant.submission = file.name; alert('Submission Uploaded'); renderParticipants(); updateLeaderboard(); }
}

// Render Participants
function renderParticipants(){
  let container = document.getElementById('participants');
  container.innerHTML='';
  participants.filter(p=>p.category===currentCategory).forEach(p=>{
    container.innerHTML += `<div><strong>${p.mobile}</strong> - ${p.submission || 'No submission'} 
    <button onclick="vote('${p.mobile}')">Vote</button> - Votes: ${p.votes}</div>`;
  });
}

// Vote
function vote(mobile){
  let participant = participants.find(p=>p.mobile===mobile && p.category===currentCategory);
  if(!participant){ alert('Invalid vote'); return; }
  let voteCost = Math.max(1, Math.floor(participant.entryFee*0.1));
  if(coins < voteCost){ alert('Not enough coins'); return; }
  coins -= voteCost;
  participant.votes +=1;
  renderParticipants(); updateCoins(); updateLeaderboard();
}

// Buy Vote
function buyVote(){
  let participant = participants.find(p=>p.mobile===currentMobile && p.category===currentCategory);
  if(!participant){ alert('Join contest first!'); return; }
  let voteCost = Math.max(1, Math.floor(participant.entryFee*0.1));
  if(coins<voteCost){ alert('Not enough coins'); return; }
  coins -= voteCost; participant.votes +=1;
  alert('Vote cast! Cost: ' + voteCost + ' coins');
  renderParticipants(); updateCoins(); updateLeaderboard();
}

// Buy Featured Slot
function buyFeaturedSlot(){
  let participant = participants.find(p=>p.mobile===currentMobile && p.category===currentCategory);
  if(!participant){ alert('Join contest first!'); return; }
  let featuredCost = Math.max(5, Math.floor(participant.entryFee*0.5));
  if(coins < featuredCost){ alert('Not enough coins'); return; }
  coins -= featuredCost; featuredSlots.push(currentMobile);
  alert('Featured slot purchased! Cost: '+featuredCost+' coins');
  updateCoins();
}

// VIP
function buyVIP(){ if(vip){ alert('Already VIP'); return; } vip=true; alert('VIP Subscribed!'); }

// Coins & Leaderboard
function updateCoins(){ document.getElementById('coinCount').innerText = coins; }
function updateLeaderboard(){
  let lb = document.getElementById('leaderboard');
  let top = participants.filter(p=>p.category===currentCategory).sort((a,b)=>b.votes-a.votes);
  lb.innerHTML='';
  top.forEach((p,i)=>{ lb.innerHTML += `<div>${i+1}. ${p.mobile} - Votes: ${p.votes}</div>`; });
}

// Free Rewards
function claimDailyCoins(){
  let today = new Date().toDateString();
  if(localStorage.getItem('dailyClaimed')===today){ alert('Already claimed today!'); return; }
  localStorage.setItem('dailyClaimed', today);
  let freeCoins = 5 + Math.floor(Math.random()*6);
  alert('You got '+freeCoins+' free coins!');
  triggerCoinReward(freeCoins);
}

function openMysteryBox(){
  let rewards = ['5 coins','10 coins','Featured Boost','VIP Trial 1 day','Nothing'];
  let choice = rewards[Math.floor(Math.random()*rewards.length)];
  alert('Mystery Box Reward: '+choice);
  if(choice.includes('coins')) triggerCoinReward(parseInt(choice));
  else if(choice.includes('Featured')) featuredSlots.push(currentMobile);
  else if(choice.includes('VIP')) vip=true;
}

function spinWheel(){
  let rewards = ['5 coins','10 coins','15 coins','Featured Boost','VIP Trial 1 day','Nothing'];
  let choice = rewards[Math.floor(Math.random()*rewards.length)];
  alert('Spin Wheel Result: '+choice);
  if(choice.includes('coins')) triggerCoinReward(parseInt(choice));
  else if(choice.includes('Featured')) featuredSlots.push(currentMobile);
  else if(choice.includes('VIP')) vip=true;
}

function claimTrialEntry(){
  let trialKey = currentCategory+'_trial';
  if(localStorage.getItem(trialKey)){ alert('Trial entry used for this category!'); return; }
  participants.push({mobile:currentMobile, category:currentCategory, submission:'', votes:0, entryFee:0});
  localStorage.setItem(trialKey,'used');
  alert('Free trial entry added! +5 coins');
  triggerCoinReward(5);
  renderParticipants(); updateLeaderboard();
}

// Coin Pop + Confetti
function triggerCoinReward(amount){
  coins += amount; updateCoins(); showCoinPop(amount); launchConfetti();
}

function showCoinPop(amount){
  let coin=document.createElement('div');
  coin.className='coin-popup'; coin.innerText='+'+amount+' 💰';
  coin.style.left=(window.innerWidth/2+(Math.random()*100-50))+'px';
  coin.style.top=(window.innerHeight/2+(Math.random()*50-25))+'px';
  document.body.appendChild(coin);
  setTimeout(()=> coin.remove(),1000);
}

function launchConfetti(){
  const canvas=document.getElementById('confetti-canvas');
  const ctx=canvas.getContext('2d'); canvas.width=window.innerWidth; canvas.height=window.innerHeight;
  let confettis=[]; for(let i=0;i<100;i++){ confettis.push({x:Math.random()*canvas.width,y:Math.random()*canvas.height-canvas.height,r:Math.random()*6+4,d:Math.random()*20,color:`hsl(${Math.random()*360},100%,50%)`}); }
  let angle=0; function draw(){
    ctx.clearRect(0,0,canvas.width,canvas.height);
    confettis.forEach(c=>{
      ctx.beginPath(); ctx.arc(c.x,c.y,c.r,0,Math.PI*2); ctx.fillStyle=c.color; ctx.fill();
      c.y+=2+Math.sin(angle+c.d); if(c.y>canvas.height)c.y=0;
    });
    angle+=0.05; requestAnimationFrame(draw);
  }
  draw();
  setTimeout(()=> ctx.clearRect(0,0,canvas.width,canvas.height),2000);
}
