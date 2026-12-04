/*! OpenFlash app | https://github.com/bobaka10/openflash
 *  Copyright (c) 2026 @bobaka10
 *  SPDX-License-Identifier: MIT. See the LICENSE file. */
/* The flashing code is loaded on demand so the page itself always renders, even if a host serves a file wrongly. */
const lib={};
async function load(){
  if(!lib.ok){
    try{
      const [f,a,hp]=await Promise.all([import("./flash.js"),import("./adb.js"),import("./help.js")]);
      Object.assign(lib,{Flasher:f.Flasher,FastbootError:f.FastbootError,AdbSideloader:a.AdbSideloader,explain:hp.explain,ok:true});
    }catch(e){
      throw new Error("The installer code could not be loaded ("+((e&&e.message)||e)+"). The web host may be serving the .js files with a wrong type, or some files were not uploaded. Upload the whole folder (app.js, flash.js, adb.js, help.js, fastboot.min.js) and reload with Ctrl+F5.");
    }
  }
  return lib;
}
load().catch(()=>{});   // preload in the background, errors are shown when you press a button

/* ---------- Data ---------- */
const DEVICES = [
{id:"bluejay", brand:"Google", name:"Google Pixel 6a", note:"bluejay · Evolution X and LineageOS work, tested", unlock:"Standard Pixel unlock. Wipes data.", roms:[
 {id:"evolutionx", name:"Evolution X 11.11 (Android 16)", src:"evolution-x.org", tag:"Official, tested", kind:"ok",
  desc:"Official Evolution X build for the Pixel 6a. The download page offers a build with Google apps and a vanilla build without them: pick one and take all four files from that same build. Its own recovery is installed from the boot, dtbo and vendor_boot images, then you sideload the ROM.",
  url:"https://evolution-x.org/device/bluejay",
  prereq:"I read the ROM's flashing instructions, and my Pixel 6a is up to date with the latest official Android update (or the ROM's page says it does not matter).",
  files:[
   {role:"boot", label:"boot.img", ext:".img", minMB:8, sha256:"", hint:"boot.img for bluejay from the ROM's download page. The recovery is inside it."},
   {role:"dtbo", label:"dtbo.img", ext:".img", minMB:0.5, sha256:"", hint:"dtbo.img for bluejay from the same build."},
   {role:"vendor_boot", label:"vendor_boot.img", ext:".img", minMB:4, sha256:"", hint:"vendor_boot.img for bluejay from the same build. Newer Pixels need this extra file for the recovery."},
   {role:"rom", label:"ROM Zip", ext:".zip", minMB:300, codename:true, sha256:"", hint:"The main package, named like EvolutionX-16.0-...-bluejay-11.11-Official.zip. Choose the Google apps (GApps) or the vanilla build and keep the other files from the same one."}],
  plan:{recoveryName:"Evolution X recovery", product:"bluejay", flash:[{role:"boot", partition:"boot"},{role:"dtbo", partition:"dtbo"},{role:"vendor_boot", partition:"vendor_boot"}]},
  steps:["Verify the files (boot.img, dtbo.img, vendor_boot.img, ROM zip)","Phone in Bootloader mode (Power + Vol Down), connect via WebUSB","Flash boot.img, dtbo.img and vendor_boot.img","Reboot to recovery (the page does it, or pick 'Recovery mode' with the volume keys)","On phone: Factory reset -> Format data / factory reset","On phone: Apply update -> Apply from ADB, then sideload the ROM zip from this page","Reboot into Evolution X"]},
{id:"lineage", name:"LineageOS", src:"lineageos.org", tag:"Official, tested", kind:"ok",
  desc:"Official LineageOS build for the Pixel 6a. Installed through Lineage Recovery, which needs the boot, dtbo and vendor_boot images from the same build as the ROM zip. Never mix files from different builds.",
  url:"https://download.lineageos.org/devices/bluejay/builds",
  prereq:"I read the LineageOS install page for the Pixel 6a, and my phone runs the stock firmware version it asks for (that version can be lower than the LineageOS version).",
  files:[
   {role:"boot", label:"boot.img", ext:".img", minMB:8, sha256:"", hint:"boot.img from the LineageOS builds page for bluejay. The recovery is inside it."},
   {role:"dtbo", label:"dtbo.img", ext:".img", minMB:0.5, sha256:"", hint:"dtbo.img from the same build."},
   {role:"vendor_boot", label:"vendor_boot.img", ext:".img", minMB:4, sha256:"", hint:"vendor_boot.img from the same build. Lineage Recovery needs it on the Pixel 6a."},
   {role:"rom", label:"ROM Zip", ext:".zip", minMB:300, codename:true, sha256:"", hint:"The main package, named like lineage-24.0-...-nightly-bluejay-signed.zip, from the same build."}],
  plan:{recoveryName:"LineageOS recovery", product:"bluejay", flash:[{role:"boot", partition:"boot"},{role:"dtbo", partition:"dtbo", reboot:"bootloader"},{role:"vendor_boot", partition:"vendor_boot"}]},
  steps:["Verify the files (boot.img, dtbo.img, vendor_boot.img, ROM zip)","Phone in Bootloader mode (Power + Vol Down), connect via WebUSB","Flash boot.img and dtbo.img, then reboot to bootloader","Flash vendor_boot.img (Lineage Recovery)","Reboot to recovery (the page does it, or pick 'Recovery mode' with the volume keys)","On phone: Factory reset -> Format data / factory reset","On phone: Apply update -> Apply from ADB, then sideload the ROM zip from this page","Reboot into LineageOS"]},
 {id:"mistos", name:"Mist OS", src:"projectmistos.in, one maintainer", tag:"Community, tested", kind:"exp",
  desc:"AOSP-based ROM for the Pixel 6a maintained by one developer (Zabuka_Zuzu). The project's own site only provides the ROM zip (a GApps build and a smaller 'Mini' build) and does not publish a boot, dtbo or vendor_boot image, or its own recovery, for bluejay. No SHA-256 is published either. This entry therefore assumes you already have a bluejay-compatible custom recovery installed — it only reboots into that existing recovery and sideloads the Mist OS zip, nothing is flashed to the phone by this tool. Tested end to end on a real Pixel 6a through OpenFlash, using Lineage Recovery. Expect two harmless prompts in recovery: 'Signature verification failed' and 'This package will downgrade your system'. Choose 'Install anyway'. Still check the project's own install guide and its Telegram group for the latest notes.",
  url:"https://projectmistos.in/devices/bluejay",
  needsRecoveryFrom:["lineage","evolutionx"],
  prereq:"I already have a bluejay-compatible custom recovery installed and working on my phone (Mist OS does not provide its own recovery or boot/dtbo/vendor_boot images), and I understand this is a single-maintainer community build with no published checksum.",
  files:[
   {role:"rom", label:"ROM Zip", ext:".zip", minMB:300, codename:true, sha256:"", hint:"From projectmistos.in/devices/bluejay: either MistOS-4.8-Opaline-16.0-GAPPS-...-bluejay-OFFICIAL.zip (includes Google apps) or MistOS-5.1-Beta-17.0-MINI-...-bluejay-OFFICIAL.zip (smaller Google package). Both are hosted on SourceForge."}],
  plan:{recoveryName:"your existing recovery", product:"bluejay", flash:[]},
  steps:["Verify the ROM zip","Make sure a bluejay-compatible custom recovery is already installed (see the LineageOS or Evolution X entries above if you need one)","Phone in Bootloader or Recovery mode, connect via WebUSB","This sends a reboot-to-recovery command only; nothing is flashed","On phone: Factory reset -> Format data / factory reset","On phone: Apply update -> Apply from ADB, then sideload the ROM zip from this page","(Optional) If you used the Mini build and want Google apps, flash a compatible GApps package before rebooting","Reboot into Mist OS"]}]},
{id:"flame", brand:"Google", name:"Google Pixel 4", note:"flame · works, tested", unlock:"Standard Pixel unlock. Wipes data.",
 roms:[
 {id:"lineage", name:"LineageOS", src:"lineageos.org", tag:"Official, tested", kind:"ok",
  desc:"Installed through Lineage Recovery.",
  url:"https://download.lineageos.org/devices/flame/builds",
  files:[
   {role:"dtbo", label:"dtbo.img", ext:".img", minMB:0.5, sha256:"", hint:"Download 'dtbo.img' from the LineageOS builds page for flame (same build as the ROM zip). It is flashed first, without it recovery will not boot."},
   {role:"boot", label:"Lineage Recovery (boot.img)", ext:".img", minMB:20, sha256:"", hint:"Download 'boot.img' from the same page. On Pixel 4 the recovery lives inside the boot image."},
   {role:"rom", label:"ROM Zip", ext:".zip", minMB:300, codename:true, sha256:"", hint:"Download the main system package (lineage-*-flame.zip) from the same LineageOS builds page."}],
  plan:{recoveryName:"LineageOS recovery", product:"flame", flash:[{role:"dtbo", partition:"dtbo", reboot:"bootloader"},{role:"boot", partition:"boot"}]},
  steps:["Verify the files (dtbo.img, boot.img, ROM zip)","Phone in Bootloader mode (Power + Vol Down), connect via WebUSB","Flash dtbo.img, then reboot to bootloader","Flash boot.img (Lineage Recovery)","Reboot to recovery (or pick 'Recovery mode' with the volume keys)","On phone: Factory reset -> Format data / factory reset","On phone: Apply update -> Apply from ADB, then sideload the ROM zip from this page","Reboot into LineageOS"]},
 {id:"heckeros", name:"HeckerOS 1.0 (Android 17)", src:"xdaforums.com, one developer", tag:"Community, tested", kind:"exp",
  desc:"Android 17 based on PixelOS, with 3D Face Unlock, Motion Sense and Google Camera. Google apps are included, do not flash a separate GApps package. Needs stock Android 13 firmware first. Development build: USB debugging is on by default and any connected computer is accepted without a prompt, so turn it off in Developer options after installing.",
  url:"https://xdaforums.com/t/rom-17-flame-heckeros-1-0-google-pixel-4-3d-faceid-motion-sense-g-cam-10-27-2026.4806556/",
  prereq:"My Pixel 4 runs the latest stock Android 13 firmware for flame, which this ROM requires. I understand this is a development build with USB debugging on by default.",
  files:[
   {role:"dtbo", label:"dtbo.img", ext:".img", minMB:0.5, sha256:"", hint:"The dtbo.img from the same flame build as the ROM zip (not the Pixel 4 XL)."},
   {role:"boot", label:"boot.img (recovery)", ext:".img", minMB:20, sha256:"", hint:"The boot.img that matches the same flame build. The ROM's recovery is inside this file."},
   {role:"rom", label:"ROM Zip", ext:".zip", minMB:300, codename:true, sha256:"", hint:"The HeckerOS ROM zip for flame from the download page."}],
  plan:{recoveryName:"HeckerOS recovery", product:"flame", flash:[{role:"dtbo", partition:"dtbo", reboot:"bootloader"},{role:"boot", partition:"boot"}]},
  steps:["Verify the files (dtbo.img, boot.img, ROM zip)","Phone in Bootloader mode (Power + Vol Down), connect via WebUSB","Flash dtbo.img, then reboot to bootloader","Flash boot.img","Reboot to recovery (or pick 'Recovery mode' with the volume keys)","On phone: Factory reset -> Format data / factory reset","On phone: Apply update -> Apply from ADB, then sideload the ROM zip from this page","Reboot into HeckerOS"]},
 {id:"evolutionx", name:"Evolution X, Android 17 (unofficial)", src:"xdaforums.com, one developer", tag:"Community, tested", kind:"exp",
  desc:"Pixel-style ROM with extra customization, built unofficially for the Pixel 4 by one developer. The thread title still says Android 16: use the files from the linked post on page 9, which has the Android 17 build. Use the flame files only, the thread also has Pixel 4 XL (coral) files.",
  url:"https://xdaforums.com/t/rom-16-0-0_r4-unofficial-evolution-x-11-6-1-pixel-4-4-xl-02-09-2026-wireguard-kernelsu-next.4707120/page-9#post-90771528",
  prereq:"I read the linked post (page 9) including any firmware requirement, and I am using its flame files, not the Pixel 4 XL ones. I understand this is an unofficial build by one developer.",
  files:[
   {role:"dtbo", label:"dtbo.img", ext:".img", minMB:0.5, sha256:"", hint:"The dtbo.img for flame from the linked post, the same build as the zip. The first post of the thread is for Android 16."},
   {role:"boot", label:"boot.img (recovery)", ext:".img", minMB:20, sha256:"", hint:"The boot.img for flame from the same build. The ROM's recovery is inside this file."},
   {role:"rom", label:"ROM Zip", ext:".zip", minMB:300, codename:true, sha256:"", hint:"The ROM zip for flame, named like EvolutionX-...-flame-...-Unofficial.zip."}],
  plan:{recoveryName:"Evolution X recovery", product:"flame", flash:[{role:"dtbo", partition:"dtbo", reboot:"bootloader"},{role:"boot", partition:"boot"}]},
  steps:["Verify the files (dtbo.img, boot.img, ROM zip)","Phone in Bootloader mode (Power + Vol Down), connect via WebUSB","Flash dtbo.img, then reboot to bootloader","Flash boot.img","Reboot to recovery (or pick 'Recovery mode' with the volume keys)","On phone: Factory reset -> Format data / factory reset","On phone: Apply update -> Apply from ADB, then sideload the ROM zip from this page","Reboot into Evolution X"]}]},
{id:"clover", brand:"Xiaomi", name:"Xiaomi Mi Pad 4 / 4 Plus", note:"clover · works, tested. Bootloader must be unlocked", unlock:"Needs a Mi account and a waiting period (often several days) to unlock. Wipes data.",
 prereq:"My tablet's bootloader is already unlocked, and I understand each ROM here needs the recovery image its own thread names.", roms:[
 {id:"pe-plus", name:"PixelExperience Plus (Android 13)", src:"xdaforums.com, discontinued", tag:"Official, discontinued, tested", kind:"ok",
  desc:"Includes Google apps, so no GApps package is needed. It uses dynamic partitions, so it needs the PE recovery that comes with the ROM.",
  url:"https://xdaforums.com/t/rom-13-official-4-19-dynamicpartition-pixelexperience-plus-for-mi-pad-4-4-plus-discontinued.4551151/",
  prereq:"My tablet's bootloader is already unlocked, and I understand this ROM only works with its own PE recovery (TWRP and OrangeFox will not work).",
  files:[
   {role:"recovery", label:"PE Recovery (recovery.img)", ext:".img", minMB:10, sha256:"", hint:"The recovery .img from the same folder as the ROM on the download page (a file of about 28 MB). Do not use TWRP or OrangeFox."},
   {role:"rom", label:"ROM zip", ext:".zip", minMB:300, codename:true, sha256:"", hint:"The ROM, for example PixelExperience_Plus_clover-13.0-20240126-2042-OFFICIAL.zip (about 1.6 GB). If the download keeps failing, pick a different mirror on the file host."}],
  plan:{products:["clover"], flash:[{role:"recovery", partition:"recovery"}],
   manualRecovery:"IMPORTANT: do NOT start Android now. If Android boots, the original recovery can replace the one you just flashed, and you would have to flash it again.\nOpen the recovery by hand:\n  1. Unplug the cable.\n  2. Hold Power + Volume Up on the tablet and keep holding them. The tablet restarts.\n  3. When the Mi logo appears, release Power but keep holding Volume Up until the PixelExperience recovery menu shows.\nStill Android or back at fastboot? Switch the tablet off, enter the bootloader with Power + Volume Down and flash the recovery again.",
   sideloadNote:"Messages about 'metadata' or 'libfs_mgr' during the first install are normal for this ROM, ignore them."},
  steps:["Verify the files (recovery.img and the ROM zip)","Tablet in Fastboot mode (Power + Volume Down), connect via WebUSB","Flash recovery.img (PE Recovery)","Hold Power + Volume Up to open the recovery (do not boot Android first)","On the tablet: Factory reset -> Format data / factory reset","On the tablet: Apply update -> Apply from ADB, then sideload the ROM zip from this page","Reboot into PixelExperience"]},
 {id:"lineage-clover", name:"LineageOS 23.2 (Android 16, unofficial)", src:"xdaforums.com, kyasu (one developer)", tag:"Community, unofficial", kind:"exp",
  desc:"Unofficial LineageOS 23.2 (Android 16) for the Mi Pad 4 by kyasu, marked Stable by the developer. It has no Google apps. The developer's own flow: flash the recovery from fastboot, boot it with Volume Up + Power, optionally format data if MIUI or LineageOS 19.1 was installed before, then install the ROM zip. Use the Lineage recovery (recovery-clover-A16.img) from the thread: it supports adb sideload but cannot decrypt data, so install updates by sideload or from the SD card. The thread also offers a modified TWRP for A16; this page's sideload step is written for the Lineage recovery. Latest build: lineage-23.2-20261011-UNOFFICIAL-clover.zip.",
  url:"https://xdaforums.com/t/rom-16-clover-lineageos-23-2-for-xiaomi-mi-pad-4-unofficial.4514507/",
  prereq:"I read the XDA thread, I downloaded recovery-clover-A16.img (not an older TWRP or OrangeFox), and I understand this is an unofficial build by one developer.",
  files:[
   {role:"recovery", label:"Lineage Recovery (recovery-clover-A16.img)", ext:".img", minMB:10, sha256:"", hint:"recovery-clover-A16.img from the developer's SourceForge link in the XDA thread (about 28 MB). The ROM zip may also contain a recovery.img, but the thread names this file, so use it."},
   {role:"rom", label:"ROM zip", ext:".zip", minMB:300, codename:true, sha256:"", hint:"lineage-23.2-20261011-UNOFFICIAL-clover.zip from the XDA thread (about 1.1 GB). Do not unzip it."}],
  plan:{products:["clover"], flash:[{role:"recovery", partition:"recovery"}],
   manualRecovery:"IMPORTANT: do NOT start Android now. If Android boots, the original recovery can replace the one you just flashed, and you would have to flash it again.\nOpen the recovery by hand:\n  1. Unplug the cable.\n  2. Hold Power + Volume Up on the tablet and keep holding them. The tablet restarts.\n  3. When the Mi logo appears, release Power but keep holding Volume Up until the recovery menu shows.\nStill Android or back at fastboot? Switch the tablet off, enter the bootloader with Power + Volume Down and flash the recovery again.",
   sideloadNote:"Lineage recovery cannot decrypt data, so sideload is the way to install this ROM and its updates. Warnings about 'metadata' during the first install can be ignored."},
  steps:["Verify the files (recovery-clover-A16.img and the ROM zip)","Tablet in Fastboot mode (Power + Volume Down), connect via WebUSB","Flash the recovery","Hold Power + Volume Up to open the recovery (do not boot Android first)","On the tablet: Factory reset -> Format data / factory reset (needed if MIUI or LineageOS 19.1 was installed before; back up the SD card first)","On the tablet: Apply update -> Apply from ADB, then sideload the ROM zip from this page","(Optional) Google apps: this page sideloads one zip only. For MindTheGapps 16.0.0-arm64, run Apply from ADB again with your own adb, before the first boot","Reboot into LineageOS"]}]}
];

/* ---------- Incremental SHA-256 ---------- */
function Sha256(){
  const K=[], H=[]; let p=2;
  const fr=x=>((x-Math.floor(x))*4294967296)|0;
  while(K.length<64){
    let prime=true; for(let d=2;d*d<=p;d++) if(p%d===0){prime=false;break}
    if(prime){ if(H.length<8) H.push(fr(Math.sqrt(p))); K.push(fr(Math.cbrt(p))) }
    p++;
  }
  const W=new Int32Array(64), buf=new Uint8Array(64); let bl=0, total=0;
  const rr=(x,n)=>(x>>>n)|(x<<(32-n));
  function block(b,o){
    for(let i=0;i<16;i++) W[i]=b[o+4*i]<<24|b[o+4*i+1]<<16|b[o+4*i+2]<<8|b[o+4*i+3];
    for(let i=16;i<64;i++){
      const a=W[i-15], c=W[i-2];
      W[i]=(W[i-16]+(rr(a,7)^rr(a,18)^(a>>>3))+W[i-7]+(rr(c,17)^rr(c,19)^(c>>>10)))|0;
    }
    let [A,B,C,D,E,F,G,Hh]=H;
    for(let i=0;i<64;i++){
      const t1=(Hh+(rr(E,6)^rr(E,11)^rr(E,25))+((E&F)^(~E&G))+K[i]+W[i])|0;
      const t2=((rr(A,2)^rr(A,13)^rr(A,22))+((A&B)^(A&C)^(B&C)))|0;
      Hh=G;G=F;F=E;E=(D+t1)|0;D=C;C=B;B=A;A=(t1+t2)|0;
    }
    H[0]=(H[0]+A)|0;H[1]=(H[1]+B)|0;H[2]=(H[2]+C)|0;H[3]=(H[3]+D)|0;
    H[4]=(H[4]+E)|0;H[5]=(H[5]+F)|0;H[6]=(H[6]+G)|0;H[7]=(H[7]+Hh)|0;
  }
  return {
    update(d){
      total+=d.length; let i=0;
      if(bl){ while(i<d.length&&bl<64) buf[bl++]=d[i++]; if(bl===64){block(buf,0);bl=0} }
      for(;i+64<=d.length;i+=64) block(d,i);
      while(i<d.length) buf[bl++]=d[i++];
    },
    hex(){
      const bits=total*8, pad=new Uint8Array(((bl<56)?56-bl:120-bl)+8); pad[0]=0x80;
      const dv=new DataView(pad.buffer);
      dv.setUint32(pad.length-8, Math.floor(bits/4294967296)); dv.setUint32(pad.length-4, bits>>>0);
      this.update(pad);
      return H.map(x=>(x>>>0).toString(16).padStart(8,"0")).join("");
    }
  };
}
async function hashFile(file,onProgress){
  const s=Sha256(), CH=8*1048576;
  for(let o=0;o<file.size;o+=CH){
    s.update(new Uint8Array(await file.slice(o,o+CH).arrayBuffer()));
    onProgress(Math.min(1,(o+CH)/file.size));
  }
  return s.hex();
}

/* ---------- UI ---------- */
/* Generic (non-ROM-specific) wizard chrome is bilingual; follows window.OFLang.
   Device and ROM names, descriptions, file hints and flashing steps in DEVICES
   above stay in English, since they are authored per build. */
function L(){ return (window.OFLang && window.OFLang.get()) || "en"; }
const STR = {
en: {
  labels: ["Brand","Device","ROM","Files","Prepare","Install"],
  back: "Back",
  continue: "Continue",
  unlockWord: "Unlock",
  noFileChosen: "No file chosen.",
  readyToVerify: "Ready to verify.",
  sumPlaceholder: "Optional: SHA-256 checksum, only if the download page shows one",
  verifyFile: "Verify file",
  chooseFileFirst: "Choose a file first.",
  wrongType: (ext,name)=>"Wrong file type. Expected a "+ext+" file but got "+name+".",
  tooSmall: (size,label)=>"The file is only "+size+" MB, too small for a "+label+". The download may be incomplete.",
  notReal: (label)=>"The contents do not look like a real "+label+". It may be damaged or you picked the wrong file (for example boot.img in the dtbo box).",
  badChecksumLen: "A SHA-256 checksum has 64 characters (0-9, a-f). Fix it or leave the field empty.",
  nameWarn: (id)=>" Warning: the file name does not contain '"+id+"'. Make sure this build is for your device.",
  checkingChecksum: "Checking the checksum…",
  checksumMismatch: "The checksum does not match. Download the file again and do not flash this one.",
  verified: (name,size,warn)=>"Verified. "+name+" ("+size+" MB) matches the checksum."+warn,
  basicChecks: (warn)=>"Basic checks passed (file type, size, contents). No checksum was compared."+warn,
  couldNotRead: (msg)=>"Could not read the file: "+msg,
  shaLink: "How do I get the SHA-256 of my file?",
  chooseBrand: "Choose the brand of your device.",
  devicesCount: (n)=>n+(n===1?" device":" devices"),
  whichDevice: (brand)=>"Which "+brand+" device do you want to flash?",
  chooseRom: (name)=>"Choose a ROM for "+name+".",
  source: (src)=>"Source: "+src,
  getFiles: (name,id)=>"Get the right files for your "+name+" (codename: "+id+"). Five steps:",
  getFilesSteps: (id)=>["Open the download page with the button below.","On the opened tab, pick the version you want and download all the files listed below to your computer.","Attach the downloaded files in the matching boxes. They stay on your computer, nothing is uploaded.","Click the \"Verify file\" button under each box.","When every file is verified, click \"Continue\"."],
  openDlPage: (name)=>"Open "+name+" download page",
  noDlLink: "No download link has been added for this build yet. Use the maintainer's page and copy its checksum.",
  beforeInstall: (rom,dev)=>"Before you install "+rom+" on "+dev+", confirm each point.",
  checklist: (unlock)=>["I backed up my data. Installing erases everything on the phone.","The battery is above 50% and I am using a good USB data cable plugged directly into the computer.","I closed other programs that use the phone over USB (adb, Android Studio, phone managers).","My bootloader is unlocked. (Follow the steps on the page: {unlock})","I understand the phone could be bricked and I do this at my own risk."],
  expWarn: "This is an unofficial community build. I checked who made it and where it comes from.",
  installOn: (rom,dev)=>"Install "+rom+" on "+dev+". Verified files:",
  flashProcess: "Fastboot Flash Process:",
  noWebUsb: "This browser does not support WebUSB. Open the site in Chrome or Edge on a computer.",
  readyBase: "Ready.\nPut the phone in Bootloader mode (Power + Vol Down) and connect it with a good USB cable.\n",
  connectBtn: "1. Connect & Flash Recovery",
  sideloadBtn: "2. Sideload ROM",
  flashAgainBtn: "1. Flash recovery again",
  webUsbAlert: "WebUSB is not supported in this browser. Use Chrome or Edge on a computer.",
  connecting: "[1] Connecting. Choose your phone in the USB picker...",
  connected: (p)=>`Connected: product=${p.product}, slot=${p.slot}, unlocked=${p.unlocked}, mode=${p.userspace==="yes"?"fastbootd":"bootloader"}`,
  wrongCodename: (got,want)=>`This phone reports codename '${got}', but this install is for '${want}'. Stopped, nothing was flashed.`,
  locked: "The bootloader is locked. Unlock it first with the Unlock page (unlock.html). Stopped, nothing was flashed.",
  switching: "Phone is in fastbootd, switching to the bootloader...",
  backInBootloader: "  back in bootloader.",
  fileMissing: (role)=>"File '"+role+"' is missing. Go back and choose it.",
  flashing: (n,name,size,part)=>`[${n}] Flashing ${name} (${size} MB) to '${part}'...`,
  done: "    done.",
  rebootingTo: (t)=>`    Rebooting to ${t} (the screen goes black for a few seconds)...`,
  phoneBack: "    phone is back, continuing.",
  rebootingRecovery: (n)=>`[${n}] Rebooting to recovery...`,
  manualReboot: "The bootloader refused the automatic reboot. Do it by hand:\n  1. On the phone, press Volume keys until 'Recovery mode' shows.\n  2. Press Power to select it.",
  cmdSent: (name)=>"Command sent. The phone should show "+(name?"the "+name:"the recovery")+" in a few seconds.\nIf it returns to the fastboot screen instead, choose 'Recovery mode' with the volume keys + Power.",
  nextSteps: "\nNext, on the phone (in recovery):\n  1. Factory reset -> Format data / factory reset -> confirm.\n  2. Back to the main menu: Apply update -> Apply from ADB.\n  3. Click 'Sideload ROM' below and pick the phone again in the USB picker.",
  romMissing: "ROM zip is missing. Go back and choose it.",
  sideloadPick: "\n[Sideload] Pick the phone in the USB picker (the entry usually mentions 'adb' or 'sideload')...",
  sideloadConnected: (banner,name,size)=>"Connected to recovery ("+banner+").\nSending "+name+" ("+size+" MB). Do not unplug the cable.",
  sideloadDone: "    done. The ROM was sent to the phone.\n\nNow watch the phone:\n  - 'Install completed with status 0' means the install worked.\n  - If it asks 'To install additional packages, you need to reboot recovery first', choose No. That is normal.\n  - Then choose 'Reboot system now'. The first start takes several minutes.\n  - If it says 'Signature verification failed', choose No: the ZIP is damaged or not official. Check its SHA-256 (see Guides) and download it again.",
  recoveryNoteTitle: (name)=>name+" needs a recovery that is already installed",
  recoveryNoteBody: (name)=>name+" does not publish its own recovery (or boot/dtbo/vendor_boot images) for this phone. It only works if a compatible custom recovery is already on the phone — this tool then just reboots into it and sideloads the "+name+" zip, nothing else is flashed.",
  recoveryHaveIt: "I already have a recovery installed — continue",
  recoveryFlashFirst: (name)=>"I don't have one — flash "+name+" recovery first",
  recoveryBack: "Back"
},
bg: {
  labels: ["Марка","Устройство","ROM","Файлове","Подготовка","Инсталация"],
  back: "Назад",
  continue: "Продължи",
  unlockWord: "Отключване",
  noFileChosen: "Няма избран файл.",
  readyToVerify: "Готово за проверка.",
  sumPlaceholder: "По избор: SHA-256 контролна сума, само ако страницата за сваляне показва такава",
  verifyFile: "Провери файла",
  chooseFileFirst: "Избери файл първо.",
  wrongType: (ext,name)=>"Грешен тип файл. Очакваше се файл "+ext+", но е получен "+name+".",
  tooSmall: (size,label)=>"Файлът е само "+size+" MB, твърде малък за "+label+". Свалянето може да е незавършено.",
  notReal: (label)=>"Съдържанието не прилича на истински "+label+". Може да е повреден или си избрал грешния файл (например boot.img в полето за dtbo).",
  badChecksumLen: "SHA-256 контролната сума има 64 символа (0-9, a-f). Поправи я или остави полето празно.",
  nameWarn: (id)=>" Внимание: името на файла не съдържа '"+id+"'. Увери се, че този build е за твоето устройство.",
  checkingChecksum: "Проверка на контролната сума…",
  checksumMismatch: "Контролната сума не съвпада. Свали файла отново и не флашвай този.",
  verified: (name,size,warn)=>"Проверено. "+name+" ("+size+" MB) съвпада с контролната сума."+warn,
  basicChecks: (warn)=>"Основните проверки минаха (тип файл, размер, съдържание). Не е сравнена контролна сума."+warn,
  couldNotRead: (msg)=>"Файлът не можа да бъде прочетен: "+msg,
  shaLink: "Как да взема SHA-256 на моя файл?",
  chooseBrand: "Избери марката на устройството си.",
  devicesCount: (n)=>n+(n===1?" устройство":" устройства"),
  whichDevice: (brand)=>"Кое устройство "+brand+" искаш да флашнеш?",
  chooseRom: (name)=>"Избери ROM за "+name+".",
  source: (src)=>"Източник: "+src,
  getFiles: (name,id)=>"Вземи правилните файлове за твоя "+name+" (кодово име: "+id+"). Пет стъпки:",
  getFilesSteps: (id)=>["Отвори страницата за сваляне на файловете с бутона по-долу.","В отворения tab избери коя версия искаш и свали на компютъра си всички файлове, посочени по-долу.","Прикачи свалените файлове в съответните полета. Те остават на компютъра ти, нищо не се качва.","Натисни бутона „Провери файла“ под всяко поле.","Когато всички файлове са проверени, натисни „Продължи“."],
  openDlPageopenDlPage: (name)=>"Отвори страницата за сваляне на "+name,
  noDlLink: "Все още не е добавен линк за сваляне на този build. Ползвай страницата на автора и копирай контролната му сума.",
  beforeInstall: (rom,dev)=>"Преди да инсталираш "+rom+" на "+dev+", потвърди всяка точка.",
  checklist: (unlock)=>["Направих резервно копие на данните си. Инсталацията изтрива всичко на телефона.","Батерията е над 50% и ползвам добър USB кабел за данни, включен директно в компютъра.","Затворих другите програми, които ползват телефона през USB (adb, Android Studio, мениджъри на телефони).","Bootloader-ът ми е отключен. (Изпълни стъпките от страница: {unlock})","Разбирам, че телефонът може да се счупи и правя това на собствен риск."],
  expWarn: "Това е неофициален build от общността. Проверих кой го е направил и откъде идва.",
  installOn: (rom,dev)=>"Инсталирай "+rom+" на "+dev+". Проверени файлове:",
  flashProcess: "Процес на флашване (Fastboot):",
  noWebUsb: "Този браузър не поддържа WebUSB. Отвори сайта в Chrome или Edge на компютър.",
  readyBase: "Готово.\nСложи телефона в Bootloader режим (Power + Vol Down) и го свържи с добър USB кабел.\n",
  connectBtn: "1. Свържи се и флашни recovery",
  sideloadBtn: "2. Sideload на ROM-а",
  flashAgainBtn: "1. Флашни recovery отново",
  webUsbAlert: "Този браузър не поддържа WebUSB. Ползвай Chrome или Edge на компютър.",
  connecting: "[1] Свързване. Избери телефона си в USB прозореца...",
  connected: (p)=>`Свързан: product=${p.product}, slot=${p.slot}, unlocked=${p.unlocked}, mode=${p.userspace==="yes"?"fastbootd":"bootloader"}`,
  wrongCodename: (got,want)=>`Този телефон съобщава кодово име '${got}', но тази инсталация е за '${want}'. Спряно, нищо не е флашнато.`,
  locked: "Bootloader-ът е заключен. Отключи го първо от страницата за отключване (unlock.html). Спряно, нищо не е флашнато.",
  switching: "Телефонът е в fastbootd, превключване към bootloader...",
  backInBootloader: "  обратно в bootloader.",
  fileMissing: (role)=>"Файлът '"+role+"' липсва. Върни се назад и го избери.",
  flashing: (n,name,size,part)=>`[${n}] Флашване на ${name} (${size} MB) в '${part}'...`,
  done: "    готово.",
  rebootingTo: (t)=>`    Рестартиране към ${t} (екранът почернява за няколко секунди)...`,
  phoneBack: "    телефонът се върна, продължаваме.",
  rebootingRecovery: (n)=>`[${n}] Рестартиране към recovery...`,
  manualReboot: "Bootloader-ът отказа автоматичния рестарт. Направи го ръчно:\n  1. На телефона натискай клавишите за звук, докато се покаже 'Recovery mode'.\n  2. Натисни Power, за да го избереш.",
  cmdSent: (name)=>"Командата е изпратена. Телефонът трябва да покаже "+(name?name:"recovery")+" след няколко секунди.\nАко вместо това се върне на fastboot екрана, избери 'Recovery mode' с клавишите за звук + Power.",
  nextSteps: "\nСлед това, на телефона (в recovery):\n  1. Factory reset -> Format data / factory reset -> потвърди.\n  2. Обратно в главното меню: Apply update -> Apply from ADB.\n  3. Кликни 'Sideload на ROM-а' по-долу и избери телефона отново в USB прозореца.",
  romMissing: "ZIP файлът на ROM-а липсва. Върни се назад и го избери.",
  sideloadPick: "\n[Sideload] Избери телефона в USB прозореца (записът обикновено споменава 'adb' или 'sideload')...",
  sideloadConnected: (banner,name,size)=>"Свързан с recovery ("+banner+").\nИзпращане на "+name+" ("+size+" MB). Не изключвай кабела.",
  sideloadDone: "    готово. ROM-ът беше изпратен на телефона.\n\nСега гледай телефона:\n  - 'Install completed with status 0' значи, че инсталацията е успешна.\n  - Ако пита 'To install additional packages, you need to reboot recovery first', избери No. Това е нормално.\n  - После избери 'Reboot system now'. Първото стартиране отнема няколко минути.\n  - Ако пише 'Signature verification failed', избери No: ZIP файлът е повреден или не е официален. Провери SHA-256 (виж ръководствата) и го свали отново.",
  recoveryNoteTitle: (name)=>name+" се нуждае от вече инсталиран recovery",
  recoveryNoteBody: (name)=>name+" не публикува собствен recovery (нито boot/dtbo/vendor_boot файлове) за този телефон. Работи само ако вече имаш съвместим recovery на телефона — тогава този инструмент просто рестартира в него и прави sideload на "+name+" zip-а, нищо друго не се флашва.",
  recoveryHaveIt: "Вече имам recovery инсталиран — продължи",
  recoveryFlashFirst: (name)=>"Нямам такъв — флашни recovery на "+name+" първо",
  recoveryBack: "Назад"
}
};
function t(key){ const d=STR[L()]||STR.en; return (key in d) ? d[key] : STR.en[key]; }

const S={step:0,brand:null,dev:null,rom:null,romNote:null,ok:{},files:{}};
let busy=false;
let stage, stepsContainer;
const mb=n=>(n/1048576).toFixed(1);
function h(t,a,c){const e=document.createElement(t);Object.assign(e,a||{});(c||[]).forEach(x=>e.append(x));return e}

function renderSteps(){
  if(!stepsContainer) return;
  stepsContainer.innerHTML="";
  t("labels").forEach((l,i)=>stepsContainer.append(h("li",{className:i===S.step?"on":i<S.step?"done":"",textContent:(i+1)+". "+l})));
}

function openGuide(id){
  const d=document.getElementById(id);
  if(!d) return;
  d.open=true;
  d.scrollIntoView({behavior:"smooth",block:"start"});
}

function nav(next){
  const r=h("div",{className:"row"});
  if(S.step>0) r.append(h("button",{className:"btn ghost",textContent:t("back"),disabled:busy,onclick:()=>{
    S.step--;
    if (S.step < 3) { S.ok = {}; S.files = {}; }
    render();
  }}));
  if(next) r.append(next);
  return r;
}

function fileCard(f,upd){
  const st=h("p",{className:"st",textContent:t("noFileChosen")});
  const bar=h("i"), pr=h("div",{className:"bar2",hidden:true},[bar]);
  const inp=h("input",{type:"file",accept:f.ext});
  const sum=h("input",{type:"text",className:"sumin",placeholder:t("sumPlaceholder"),value:f.sha256||"",readOnly:!!f.sha256,spellcheck:false,autocomplete:"off"});
  const btn=h("button",{className:"btn ghost",textContent:t("verifyFile"),disabled:true});
  const say=(txt,c)=>{st.textContent=txt;st.className="st "+(c||"")};
  const reset=()=>{S.ok[f.role]=false;delete S.files[f.role];upd()};

  inp.onchange=()=>{reset();btn.disabled=!inp.files[0];say(inp.files[0]?t("readyToVerify"):t("noFileChosen"))};

  btn.onclick=async()=>{
    const file=inp.files[0], exp=sum.value.trim().toLowerCase(); reset();
    if(!file) return say(t("chooseFileFirst"),"bad");
    if(!file.name.toLowerCase().endsWith(f.ext)) return say(t("wrongType")(f.ext,file.name),"bad");
    if(file.size<(f.minMB||0)*1048576) return say(t("tooSmall")(mb(file.size),f.label.toLowerCase()),"bad");

    try {
        const head=new Uint8Array(await file.slice(0,8).arrayBuffer()), txt=String.fromCharCode(...head);
        const isAndroid=txt==="ANDROID!", isSparse=head[0]===0x3a&&head[1]===0xff&&head[2]===0x26&&head[3]===0xed, isDtbo=head[0]===0xd7&&head[1]===0xb7&&head[2]===0xab&&head[3]===0x1e, isVendorBoot=txt==="VNDRBOOT";
        const magic=f.ext===".zip" ? txt.startsWith("PK") : f.role==="dtbo" ? (isDtbo||isSparse) : f.role==="vendor_boot" ? (isVendorBoot||isSparse) : (isAndroid||isSparse);
        if(!magic) return say(t("notReal")(f.label),"bad");

        if(exp&&!/^[0-9a-f]{64}$/.test(exp)) return say(t("badChecksumLen"),"bad");
        const warn=(f.codename&&!file.name.toLowerCase().includes(S.dev.id))?t("nameWarn")(S.dev.id):"";

        if(exp){
          busy=true; btn.disabled=inp.disabled=true; pr.hidden=false; say(t("checkingChecksum"));
          const got=await hashFile(file,p=>{bar.style.width=Math.round(p*100)+"%"});
          if(got!==exp) { say(t("checksumMismatch"),"bad"); }
          else { S.ok[f.role]=true; S.files[f.role]=file; say(t("verified")(file.name,mb(file.size),warn),warn?"warn":"ok"); }
          busy=false; btn.disabled=inp.disabled=false; pr.hidden=true;
        } else {
          S.ok[f.role]=true;S.files[f.role]=file;
          say(t("basicChecks")(warn),"warn");
        }
    } catch(e) {
        say(t("couldNotRead")(e.message),"bad");
        busy=false; btn.disabled=inp.disabled=false; pr.hidden=true;
    }
    upd();
  };
  return h("div",{className:"fcard"},[h("b",{textContent:f.label+" ("+f.ext+")"}),h("p",{className:"hint",textContent:f.hint}),inp,sum,h("a",{className:"hint",href:"#guide-sha",textContent:t("shaLink"),onclick:e=>{e.preventDefault();openGuide("guide-sha")}}),h("div",{className:"row tight"},[btn]),pr,st]);
}

function render(){
  if (!stage) return;
  renderSteps(); stage.innerHTML="";
  
  if(S.step===0){
    stage.append(h("p",{className:"sum",textContent:t("chooseBrand")}));
    const g=h("div",{className:"grid"});
    [...new Set(DEVICES.map(d=>d.brand))].sort().forEach(b=>{
      const n=DEVICES.filter(d=>d.brand===b).length;
      g.append(h("button",{className:"opt",onclick:()=>{S.brand=b;S.dev=null;S.rom=null;S.romNote=null;S.step=1;render()}},[h("b",{textContent:b}),h("small",{textContent:t("devicesCount")(n)})]));
    });
    stage.append(g);
  } else if(S.step===1){
    stage.append(h("p",{className:"sum",textContent:t("whichDevice")(S.brand)}));
    const g=h("div",{className:"grid"});
    DEVICES.filter(d=>d.brand===S.brand).forEach(d=>g.append(h("button",{className:"opt",onclick:()=>{S.dev=d;S.rom=null;S.romNote=null;S.step=2;render()}},[h("b",{textContent:d.name}),h("small",{textContent:d.note})])));
    stage.append(g,nav());
  } else if(S.step===2 && S.romNote){
    const r=S.romNote;
    stage.append(h("p",{className:"sum",textContent:t("recoveryNoteTitle")(r.name)}));
    stage.append(h("p",{className:"hint"},[document.createTextNode(t("recoveryNoteBody")(r.name))]));
    const g=h("div",{className:"grid"});
    const pickRom=(target)=>{S.rom=target;S.romNote=null;S.ok={};S.files={};S.step=3;render()};
    g.append(h("button",{className:"opt",onclick:()=>pickRom(r)},[h("b",{textContent:t("recoveryHaveIt")})]));
    (r.needsRecoveryFrom||[]).forEach(id=>{
      const other=(S.dev.roms||[]).find(x=>x.id===id);
      if(other) g.append(h("button",{className:"opt",onclick:()=>pickRom(other)},[h("b",{textContent:t("recoveryFlashFirst")(other.name)}),h("small",{textContent:other.desc})]));
    });
    stage.append(g,h("div",{className:"row"},[h("button",{className:"btn ghost",textContent:t("recoveryBack"),onclick:()=>{S.romNote=null;render()}})]));
  } else if(S.step===2){
    stage.append(h("p",{className:"sum",textContent:t("chooseRom")(S.dev.name)}));
    const g=h("div",{className:"grid"});
    (S.dev.roms || []).forEach(r=>g.append(h("button",{className:"opt",onclick:()=>{
      if(r.needsRecoveryFrom){ S.romNote=r; render(); }
      else { S.rom=r;S.ok={};S.files={};S.step=3;render(); }
    }},[h("b",{textContent:r.name}),h("small",{textContent:r.desc}),h("small",{textContent:t("source")(r.src)}),h("span",{className:"tag "+r.kind,textContent:r.tag})])));
    stage.append(g,nav());
  } else if(S.step===3){
    const r=S.rom;
    stage.append(h("p",{className:"sum",textContent:t("getFiles")(S.dev.name,S.dev.id)}));
    const gl=h("ol",{className:"cmds"});
    t("getFilesSteps")(S.dev.id).forEach(s=>gl.append(h("li",{textContent:s})));
    stage.append(gl);
    stage.append(r.url
      ? h("a",{className:"btn dl",href:r.url,target:"_blank",rel:"noopener",textContent:t("openDlPage")(r.name)})
      : h("p",{className:"demo",textContent:t("noDlLink")}));

    const cont=h("button",{className:"btn",textContent:t("continue"),disabled:true,onclick:()=>{S.step=4;render()}});
    const upd=()=>{cont.disabled=busy||!(r.files||[]).every(f=>S.ok[f.role])};
    (r.files||[]).forEach(f=>stage.append(fileCard(f,upd)));
    stage.append(nav(cont));
  } else if(S.step===4){
    stage.append(h("p",{className:"sum",textContent:t("beforeInstall")(S.rom.name,S.dev.name)}));
    const items=t("checklist")(S.dev.unlock);
    if(S.rom.prereq) items.push(S.rom.prereq); else if(S.dev.prereq) items.push(S.dev.prereq);
    if(S.rom.kind==="exp") items.push(t("expWarn"));
    const cont=h("button",{className:"btn",textContent:t("continue"),disabled:true,onclick:()=>{S.step=5;render()}});
    items.forEach(it=>{
      const span=h("span",{});
      it.split("{unlock}").forEach((part,i)=>{
        if(i>0) span.append(h("a",{href:"unlock.html",target:"_blank",rel:"noopener",textContent:t("unlockWord")}));
        span.append(document.createTextNode(part));
      });
      stage.append(h("label",{className:"chk"},[h("input",{type:"checkbox",onchange:()=>{cont.disabled=stage.querySelectorAll("input:not(:checked)").length>0}}),span]));
    });
    stage.append(nav(cont));
  } else {
    stage.append(h("p",{className:"sum",textContent:t("installOn")(S.rom.name,S.dev.name)}));
    const fl=h("ul",{className:"cmds"});
    (S.rom.files||[]).forEach(f=>{const x=S.files[f.role];fl.append(h("li",{textContent:x?x.name+" ("+mb(x.size)+" MB)":f.label}))});
    stage.append(fl,h("p",{className:"sum",textContent:t("flashProcess")}));

    const ol=h("ol",{className:"cmds"});
    (S.rom.steps||[]).forEach(s=>ol.append(h("li",{textContent:s})));
    stage.append(ol);

    if(!navigator.usb) stage.append(h("div",{className:"demo",textContent:t("noWebUsb")}));

    const bar=h("i"), log=h("div",{className:"log"});
    let base=t("readyBase");
    log.textContent=base;
    const say=txt=>{base+=txt+"\n"; log.textContent=base; log.scrollTop=log.scrollHeight};
    const prog=(txt,p)=>{bar.style.width=Math.round(p*100)+"%"; log.textContent=base+txt; log.scrollTop=log.scrollHeight};
    const plan=S.rom.plan;
    const go=h("button",{className:"btn",textContent:t("connectBtn")});
    const side=h("button",{className:"btn",textContent:t("sideloadBtn")});

    let phase="connect";
    const friendly=e=>lib.explain?lib.explain(e,phase):((e&&e.message)||String(e));

    go.onclick=async()=>{
      if(busy) return;
      if(!navigator.usb){ alert(t("webUsbAlert")); return; }
      busy=true; go.disabled=side.disabled=true; bar.style.width="0%";
      phase="connect"; base=""; say(t("connecting"));
      try{
        const {Flasher,FastbootError}=await load();
        Flasher.resume();
        const fb=new Flasher();
        const info=await fb.connect();
        say(t("connected")(info));
        const okProducts=plan.products||[plan.product];
        if(!okProducts.includes(info.product)) throw new Error(t("wrongCodename")(info.product,okProducts.join("/")));
        if(info.unlocked==="no") throw new Error(t("locked"));
        if(info.userspace==="yes"){ say(t("switching")); await fb.rebootTo("bootloader"); say(t("backInBootloader")); }

        let n=2;
        for(const st of plan.flash){
          const file=S.files[st.role];
          if(!file) throw new Error(t("fileMissing")(st.role));
          phase="flash";
          say(t("flashing")(n++,file.name,mb(file.size),st.partition));
          await fb.flash(st.partition,file,p=>prog("    "+Math.round(p*100)+"%\n",p));
          bar.style.width="100%"; say(t("done"));
          if(st.reboot){ say(t("rebootingTo")(st.reboot)); await fb.rebootTo(st.reboot); say(t("phoneBack")); bar.style.width="0%"; }
        }

        phase="reboot";
        if(plan.manualRecovery){
          say("\n"+plan.manualRecovery);
        } else {
          say(t("rebootingRecovery")(n));
          let manual=false;
          try{ await fb.rebootRecovery(); }
          catch(e){ if(e instanceof FastbootError) manual=true; else throw e; }
          if(manual){
            say(t("manualReboot"));
          } else {
            say(t("cmdSent")(plan.recoveryName));
          }
        }
        say(t("nextSteps"));
      }catch(err){
        say("\n"+friendly(err));
        console.error(err);
      }finally{
        busy=false; go.disabled=side.disabled=false; go.textContent=t("flashAgainBtn");
      }
    };

    side.onclick=async()=>{
      if(busy) return;
      const rom=S.files.rom;
      if(!rom){ say(t("romMissing")); return; }
      if(!navigator.usb){ alert(t("webUsbAlert")); return; }
      busy=true; go.disabled=side.disabled=true; bar.style.width="0%";
      phase="sideload";
      say(t("sideloadPick"));
      let adb=null;
      try{
        const {AdbSideloader,Flasher:Fl}=await load();
        Fl.pause();   // stop fastboot.js from grabbing/resetting the phone while it is in sideload mode
        const usb=await AdbSideloader.requestDevice();
        adb=new AdbSideloader(usb);
        adb.log=m=>say("    [debug] "+m);
        say("    [debug] sideload code v2026-12-02b, fastboot listener paused");
        await adb.open();
        const banner=await adb.connect();
        say(t("sideloadConnected")(banner.replace(/\0/g,"").slice(0,40),rom.name,mb(rom.size)));
        await adb.sideload(rom,(p,blk,tot)=>prog("    "+Math.round(p*100)+"%  ("+mb(Math.min(rom.size,(blk+1)*65536))+" / "+mb(rom.size)+" MB)\n",p));
        bar.style.width="100%";
        say(t("sideloadDone"));
      }catch(err){
        say("\n"+friendly(err));
        console.error(err);
      }finally{
        if(adb) await adb.close();
        busy=false; go.disabled=side.disabled=false;
      }
    };

    stage.append(h("div",{className:"bar2"},[bar]),log);
    const navRow=nav(go); navRow.append(side); stage.append(navRow);
  }
}

document.addEventListener("DOMContentLoaded", () => {
  stage = document.getElementById("stage");
  stepsContainer = document.getElementById("steps");
  render();

  const bg=document.getElementById("burger"), nv=document.getElementById("nav");
  bg.onclick=()=>{const o=nv.classList.toggle("open");bg.setAttribute("aria-expanded",o)};
  nv.onclick=e=>{if(e.target.tagName==="A"){nv.classList.remove("open");bg.setAttribute("aria-expanded","false")}};

  /* Re-render the wizard chrome in the new language. Only safe while no flash/sideload
     is in progress (busy), and it resets the current step back to the start of this
     screen's inputs, which is an acceptable trade-off for a mid-flow language switch. */
  document.addEventListener("openflash-lang", () => { if(!busy) render(); });
});