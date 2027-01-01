// Each brief supplies its own answer key. Only the question and notes go to the agents.
function makeDeck(id){
 const [title,task,item,person,other,total,n,object,missing,claim]=[
 ['Pitch day','pitch','HDMI adapter','Aman','Neha',180,3,'speakers','judges','Neha is a judge.'],
 ['Robotics finals','robot demo','spare battery','Zoya','Kabir',240,4,'robots','prize','The winners get a cash prize.'],
 ['Campus radio','recording','microphone','Dev','Tara',300,3,'songs','broadcast','The show goes out live.'],
 ['Design review','review','prototype','Mira','Noor',150,2,'designs','deadline','The deadline is tonight.'],
 ['Game night','tournament','controller','Jay','Riya',360,4,'players','sponsors','The college is sponsoring the event.'],
 ['Film club','screening','projector','Sam','Diya',480,3,'films','tickets','Tickets are free.']
 ][id]
 const room=12+id,lab=3+id
 const lines=['Our '+task+' moved from Room '+room+' to Lab '+lab+'.',person+' is bringing the '+item+'.',other+' is taking questions.','We have '+total+' seconds for '+n+' '+object+'.']
 const venue=['Are we still in Room '+room+'?','Where should the team meet for the '+task+'?',['Lab '+lab,'Room '+room,'The venue is missing'],lines[0],'Line 1 gives the new venue. Room '+room+' was the old one.']
 const pickup=['Who is bringing the '+item+'?','You need the '+item+'. Who should you call?',[person,other,'Nobody is listed'],lines[1],'Line 2 names '+person+'. '+other+' is taking questions.']
 const calc=[total+' ÷ '+n,'Split the time equally. How many seconds do the '+object+' get each?',[total/n+' seconds',total+' seconds',total/n+15+' seconds'],String(total/n),'The Solver divides '+total+' by '+n+' to get '+total/n+' seconds each.']
 const left=[total+' - 30','Setup takes 30 seconds. How much time is left for the '+task+'?',[total-30+' seconds',total+' seconds',total+30+' seconds'],String(total-30),'The Solver subtracts 30 from '+total+'. That leaves '+(total-30)+' seconds.']
 const options=['The notes support it','The notes contradict it','The notes don’t say']
 const gap=[missing+'?','“'+claim+'” Can you verify that?',[options[2],options[0],options[1]],'','The notes never mention '+missing+'. There’s no evidence either way.']
 const wrong=['Are we still in Room '+room+'?','“We’re still in Room '+room+'.” Does that check out?',[options[1],options[0],options[2]],lines[0],venue[4]]
 const yes=['Who is taking questions?','“'+other+' is taking questions.” Can you confirm it?',options,lines[2],'Line 3 confirms it word for word.']
 return {title,lines,rounds:[id%2?pickup:venue,id%2?left:calc,[gap,wrong,yes][id%3]]}
}
