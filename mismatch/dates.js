"use strict";
// A reply to the opener changes the next text and the closing punch line.
// The plan you pick after the photo decides which collectible you get.
const dates = [
{
 name:"Mia",age:28, bio:"I know a quiet spot by the water.", place:"Harbor Café", alt:"A seagull watching a plate of fries",
 voice:"Just so you know, the table has an amazing view. And no roof.",
 hi:"I got us a table outside.",
 open:[["Nice. Just the two of us?","So far."],["Did you order anything?","Fries. Someone’s already called dibs."]],
 routes:[
 {say:"Don’t feed him.",text:"Try explaining that to his friends.",title:"The usual suspects",scene:"Gulls stealing Mia’s fries",end:["He brought friends.","Your fries lasted eight seconds."],tail:"The waiter charged us for a party of six."},
 {say:"Ask if he’s single.",text:"He’s coming over to introduce himself.",title:"Wingman",scene:"Mia taking a selfie with a seagull",end:["You’re the third wheel.","He paid in breadcrumbs."],tail:"Mia just updated her profile picture. You’re cropped out."}
 ]
},
{
 name:"Zoey",age:26,bio:"Dog person. Very dog person.",place:"Riverside Park",alt:"A retriever holding his leash",voice:"If we see a squirrel, I need you to promise me one thing. Save yourself.",
 hi:"Can I bring my dog?",
 open:[["Of course. I love dogs.","Great. He’s planned the whole afternoon."],["Does he like strangers?","Everyone except the mailman. Are you the mailman?"]],
 routes:[
 {say:"Let’s go for a walk.",text:"His ears just went up. Is that a squirrel?",title:"Off to the races",scene:"A dog dragging Zoey across the park",end:["He chose a 10K.","He’s spotted a uniform."],tail:"Zoey set a personal best. You got a text from the next town."},
 {say:"Picnic by the pond?",text:"He knows a shortcut across the pond.",title:"Mud bath",scene:"Mud-covered Zoey with her dog",end:["The shortcut was a swamp.","He liked you. He loved the mud."],tail:"Your first hug was with a wet retriever. Zoey went home to shower."}
 ]
},
{
 name:"Nina",age:27,bio:"I’m a very good loser.",place:"Lucky Lanes",alt:"A pink bowling ball at a neon bowling alley",voice:"My coach says I have incredible power. Direction is what we’re working on.",
 hi:"Bowling tonight? Loser buys dinner.",
 open:[["Deal. What’s your record?","One broken window."],["Can I have a head start?","Sure. I’ve been banned for a year. I’m rusty."]],
 routes:[
 {say:"Show me your power throw.",text:"The manager’s shaking his head. I think he remembers me.",title:"Strike two",scene:"Nina next to a shattered window",end:["Make that two.","Banned for life."],tail:"Dinner money went to the window fund. It has her name on it."},
 {say:"Try the next lane instead.",text:"They’re handing me a shirt with a number on it.",title:"Going pro",scene:"Nina with a gold trophy and confetti",end:["You found her calling.","The comeback of the year."],tail:"Lane 8 was the regional final. She’s on a bus to nationals."}
 ]
},
{
 name:"Leo",age:28,bio:"Just looking for a little adventure.",place:"Sunset Pier",alt:"A Ferris wheel lit up at dusk",voice:"I’ve got two wristbands, twenty tickets, and a totally normal fear of heights.",
 hi:"I’m at the fair. Want a private ride?",
 open:[["You rented the whole wheel?","Technically, yes."],["How long have you been there?","Long enough to learn the organ music by heart."]],
 routes:[
 {say:"Wave so I can see you.",text:"Look up. A bit higher. Now call someone.",title:"Left hanging",scene:"Leo stuck at the top of a Ferris wheel",end:["The operator went home.","Going on three hours."],tail:"The wheel opens at nine. Leo asked if you’re free for breakfast."},
 {say:"Meet me at the prize booth.",text:"I won you something small. We might need a van.",title:"Emotional baggage",scene:"Leo hidden behind a huge pink teddy bear",end:["The bear got your seat.","He finally won. Sort of."],tail:"The last cab had room for two. Leo and the bear are home safe."}
 ]
},
{
 name:"Miles",age:30,bio:"I know a guy who knows a guy who makes pizza.",place:"Nonna’s Pizza",alt:"A basil pizza by a wood oven",voice:"My family owns this place. If my grandma asks if you can start tonight, just say no.",
 hi:"Good news. My grandma got us into her restaurant.",
 open:[["Table for two?","She said to come around the back."],["Should I dress up?","She’s picked out matching aprons."]],
 routes:[
 {say:"Show me how you toss the dough.",text:"First rule. Always keep your eyes on the dough.",title:"Thin crust",scene:"Pizza dough on Miles’s head",end:["He wore the special.","Should’ve worn a hat."],tail:"Nonna sent him home. She kept you for your folding technique."},
 {say:"Let’s get takeout.",text:"She just handed me the keys to a scooter.",title:"Extra shifts",scene:"Miles overloaded with pizza boxes",end:["Table for thirty-two.","You both got the job."],tail:"Your first tip was four dollars and a note that said “Less garlic.”"}
 ]
},
{
 name:"Jules",age:27,bio:"One coffee. No commitments.",place:"The Cat’s Pajamas",alt:"A tiny tabby kitten between two cups of coffee",voice:"This café has a very strict rule. If a cat falls asleep on you, you’re legally furniture.",
 hi:"Got us a spot at the cat café.",
 open:[["Hope you saved me a seat.","It’s currently occupied."],["I thought you were allergic.","I am. But look at this little guy."]],
 routes:[
 {say:"Stay put. I’m on my way.",text:"I’ve lost feeling in both legs.",title:"Purrmanent resident",scene:"Jules covered in sleeping cats",end:["Every seat was taken.","Six cats. Zero tissues."],tail:"The café closed around him. He’s listed on the floor plan now."},
 {say:"Ask if he’s up for adoption.",text:"Apparently he comes with siblings.",title:"Instant family",scene:"Jules holding three kittens in a box",end:["He left with three dates.","He chose the sneezing."],tail:"Jules cancelled dinner. He’s babyproofing the apartment."}
 ]
}
];