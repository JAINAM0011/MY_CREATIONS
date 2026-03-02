// script.js
document.addEventListener('DOMContentLoaded', function () {
  const fields = ["recipientName","courseName","issuerName","completionDate","certificateId","remarks","signatureName"];
  const previewMap = {
    recipientName:"previewName", courseName:"previewCourse", issuerName:"previewIssuer",
    completionDate:"previewDate", certificateId:"previewId", remarks:"previewRemarks", signatureName:"previewSignatureName"
  };
  const signatureUpload=document.getElementById('signatureUpload');
  const signatureImg=document.getElementById('signatureImg');
  const printBtn=document.getElementById('printBtn');
  const saveMainBtn=document.getElementById('saveMainBtn');
  const saveJpgBtn=document.getElementById('saveJpgBtn');
  const savePngBtn=document.getElementById('savePngBtn');
  const pdfBtn=document.getElementById('pdfBtn');
  const qrContainer=document.getElementById('qrCode');
  const securityKey=document.getElementById('securityKey');
  const encryptedData=document.getElementById('encryptedData');

  // Live preview updates
  fields.forEach(f=>{
    document.getElementById(f).addEventListener('input',e=>{
      document.getElementById(previewMap[f]).textContent=e.target.value||`[${f}]`;
      enableExports();
    });
  });

  // Signature upload
  signatureUpload.addEventListener('change',function(e){
    const file=e.target.files[0];
    if(file){
      const r=new FileReader();
      r.onload=ev=>{ signatureImg.src=ev.target.result; signatureImg.style.display='block'; };
      r.readAsDataURL(file);
    }
  });

  function enableExports(){ printBtn.disabled=false; saveMainBtn.disabled=false; pdfBtn.disabled=false; }

  // Encrypt
  document.getElementById('encryptBtn').addEventListener('click',function(){
    const data={name:recipientName.value,course:courseName.value,issuer:issuerName.value,
      date:completionDate.value,id:certificateId.value,remarks:remarks.value};
    if(securityKey.value.length<8){alert("Key too short!");return;}
    const encrypted=CryptoJS.AES.encrypt(JSON.stringify(data),securityKey.value).toString();
    encryptedData.value=encrypted;
    qrContainer.innerHTML="";
    new QRCode(qrContainer,{text:encrypted,width:80,height:80});
    confetti();
  });

  // Verify
  document.getElementById('verifyBtn').addEventListener('click',function(){
    const input=document.getElementById('verifyInput').value.trim();
    const result=document.getElementById('verificationResult');
    try{
      const bytes=CryptoJS.AES.decrypt(input,securityKey.value);
      const dec=JSON.parse(bytes.toString(CryptoJS.enc.Utf8));
      result.textContent="✅ Verified: "+dec.name;
      result.className="mt-2 p-2 bg-green-100 text-green-800";
      result.classList.remove("hidden");
    }catch{
      result.textContent="❌ Verification failed";
      result.className="mt-2 p-2 bg-red-100 text-red-800";
      result.classList.remove("hidden");
    }
  });

  // Print
  printBtn.addEventListener('click',()=>{
    html2canvas(document.getElementById('certificatePreview'),{scale:3}).then(c=>{
      const img=c.toDataURL("image/png");
      const w=window.open('');
      w.document.write('<img src="'+img+'" style="width:100%"/>');
      w.print();
    });
  });

  // Save JPG
  saveJpgBtn.addEventListener('click',()=>{
    html2canvas(document.getElementById('certificatePreview'),{scale:3}).then(c=>{
      const a=document.createElement('a');
      a.href=c.toDataURL('image/jpeg',1.0);
      a.download='certificate.jpg';
      a.click();
    });
  });

  // Save PNG
  savePngBtn.addEventListener('click',()=>{
    html2canvas(document.getElementById('certificatePreview'),{scale:3}).then(c=>{
      const a=document.createElement('a');
      a.href=c.toDataURL('image/png');
      a.download='certificate.png';
      a.click();
    });
  });

  // PDF
  pdfBtn.addEventListener('click',()=>{
    html2canvas(document.getElementById('certificatePreview'),{scale:3}).then(c=>{
      const img=c.toDataURL("image/jpeg",1.0);
      const {jsPDF}=window.jspdf;
      const pdf=new jsPDF('landscape','pt','a4');
      pdf.addImage(img,'JPEG',0,0,pdf.internal.pageSize.getWidth(),pdf.internal.pageSize.getHeight());
      pdf.save("certificate.pdf");
    });
  });
});
