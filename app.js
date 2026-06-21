let token = "";
let currentEmail = "";
let currentPassword = "";

function randomString(length){
  const chars =
  "abcdefghijklmnopqrstuvwxyz0123456789";

  let result = "";

  for(let i=0;i<length;i++){
    result += chars[
      Math.floor(Math.random()*chars.length)
    ];
  }

  return result;
}

async function createMailbox(){

  try{

    const domainRes =
      await fetch("https://api.mail.tm/domains");

    const domainData =
      await domainRes.json();

    const domain =
      domainData["hydra:member"][0].domain;

    const username =
      randomString(10);

    currentPassword =
      randomString(12);

    currentEmail =
      `${username}@${domain}`;

    const accountRes =
      await fetch(
        "https://api.mail.tm/accounts",
        {
          method:"POST",
          headers:{
            "Content-Type":"application/json"
          },
          body:JSON.stringify({
            address:currentEmail,
            password:currentPassword
          })
        }
      );

    if(!accountRes.ok){
      throw new Error("계정 생성 실패");
    }

    const tokenRes =
      await fetch(
        "https://api.mail.tm/token",
        {
          method:"POST",
          headers:{
            "Content-Type":"application/json"
          },
          body:JSON.stringify({
            address:currentEmail,
            password:currentPassword
          })
        }
      );

    const tokenData =
      await tokenRes.json();

    token = tokenData.token;

    document.getElementById("email")
      .value = currentEmail;

    alert("임시메일 생성 완료");

  }catch(e){

    console.error(e);

    alert(
      "실패: API 또는 CORS 문제일 수 있습니다."
    );
  }
}

async function loadMessages(){

  if(!token){
    alert("이메일 먼저 생성");
    return;
  }

  const res =
    await fetch(
      "https://api.mail.tm/messages",
      {
        headers:{
          Authorization:
          `Bearer ${token}`
        }
      }
    );

  const data =
    await res.json();

  const mails =
    data["hydra:member"] || [];

  const mailList =
    document.getElementById("mailList");

  mailList.innerHTML = "";

  mails.forEach(mail=>{

    const div =
      document.createElement("div");

    div.className = "mail";

    div.innerHTML =
      `<b>${mail.subject}</b><br>
       ${mail.from.address}`;

    div.onclick = ()=>openMail(mail.id);

    mailList.appendChild(div);

  });

  if(mails.length===0){
    mailList.innerHTML =
      "받은 메일 없음";
  }
}

async function openMail(id){

  const res =
    await fetch(
      `https://api.mail.tm/messages/${id}`,
      {
        headers:{
          Authorization:
          `Bearer ${token}`
        }
      }
    );

  const data =
    await res.json();

  document.getElementById("mailContent")
    .textContent =
      data.text ||
      data.html?.join("\n") ||
      "내용 없음";
}

document
.getElementById("createBtn")
.onclick = createMailbox;

document
.getElementById("refreshBtn")
.onclick = loadMessages;

document
.getElementById("copyBtn")
.onclick = ()=>{
  navigator.clipboard
  .writeText(currentEmail);
};