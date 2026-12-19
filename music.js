// Four little music-box loops. A user audio file takes precedence over its loop.
const musicBox = (() => {
  const tunes = [
    [72,76,79,83,81,79,76,74,72,76,79,84,83,79,76,0],
    [74,78,81,86,85,81,78,76,79,78,76,74,73,76,74,0],
    [69,72,76,79,77,76,72,71,67,71,74,77,76,74,72,0],
    [67,72,74,79,77,76,74,72,69,72,76,81,79,74,72,0]
  ];
  const birthday = [[67,.75],[67,.25],[69,1],[67,1],[72,1],[71,2],
    [67,.75],[67,.25],[69,1],[67,1],[74,1],[72,2],
    [67,.75],[67,.25],[79,1],[76,1],[72,1],[71,1],[69,2],
    [77,.75],[77,.25],[76,1],[72,1],[74,1],[72,2.8]];
  let ctx, bus, next, current = -1, media, timer, enabled = true, suspended = false;
  let birthdayBuffer, birthdaySource;
  function unlock(){
    if(!ctx) {
      try { ctx = new (window.AudioContext || window.webkitAudioContext)(); } catch {return null;}
    }
    if(ctx.state !== 'running') ctx.resume().catch(()=>{});
    return ctx;
  }
  function silence(){
    clearTimeout(timer);
    if(birthdaySource){birthdaySource.stop();birthdaySource=null;}
    if(media){ media.pause(); media.removeAttribute('src'); media = null; }
    if(bus){
      const old=bus;
      old.gain.setTargetAtTime(0,ctx.currentTime,.045);
      setTimeout(()=>old.disconnect(),350);
      bus=null;
    }
  }
  function tone(key, time, length, volume){
    if(!key) return;
    for(const [multiple, weight] of [[1,1],[2,.22],[3,.055]]){
      const wave=ctx.createOscillator(), env=ctx.createGain();
      wave.frequency.value=440*Math.pow(2,(key-69)/12)*multiple;
      env.gain.setValueAtTime(0,time);
      env.gain.linearRampToValueAtTime(weight*volume,time+.022);
      env.gain.exponentialRampToValueAtTime(.00001,time+length);
      wave.connect(env).connect(bus); wave.start(time);wave.stop(time+length+.02);
    }
  }
  function sequence(index) {
    if(!ctx || !enabled || suspended || current!==index) return;
    bus=ctx.createGain();bus.gain.value=.68;bus.connect(ctx.destination);
    const pace=[.43,.35,.5,.46,.52][index];
    const notes=index===4?birthday:tunes[index].map(n=>[n,1]);
    next=ctx.currentTime+.065;
    function schedule(){
      for(let i=0;i<notes.length;i++){
        const [key,span]=notes[i];
        tone(key,next,1.2+span*.22,.145);
        if(index===4){
          const chords = {2:[48,55,64],5:[43,55,62],8:[43,59,65],11:[48,55,64],14:[48,55,64],17:[41,57,60],21:[48,55,64],23:[43,55,62],24:[48,55,64]};
          chords[i]?.forEach((k,j)=>tone(k,next+.055*j,2.35,.068));
        }else if(i%4===0){
          [key-24,key-17].forEach((k,j)=>tone(k,next+j*pace,2,.07));
        }
        next+=span*pace;
      }
      if(index!==4)timer=setTimeout(schedule,Math.max(100,(next-ctx.currentTime-.7)*1000));
    }
    schedule();
  }
  // 吹气或长按结束时已离开点击事件，提前用已解锁的音频上下文准备生日歌。
  function prepareBirthday(){
    if(!ctx || !greeting.birthdaySong || birthdayBuffer || location.protocol==='file:') return;
    birthdayBuffer=fetch(greeting.birthdaySong)
      .then(response=>response.arrayBuffer())
      .then(data=>ctx.decodeAudioData(data))
      .catch(()=>{birthdayBuffer=null;return null;});
  }
  async function play(index){
    silence();current=index;
    if(index<0 || !enabled || suspended) return;
    unlock();
    const src=index===4?greeting.birthdaySong:greeting.surprises[index].music;
    if(!src) return sequence(index);
    if(ctx && location.protocol!=='file:'){
      bus=ctx.createGain();bus.gain.value=0;bus.gain.setTargetAtTime(.8,ctx.currentTime,.12);
      bus.connect(ctx.destination);
      if(index===4 && birthdayBuffer){
        const output=bus;
        const buffer=await birthdayBuffer;
        if(output!==bus) return; // 等待时已静音或离开祝福页
        if(buffer){
          birthdaySource=ctx.createBufferSource();
          birthdaySource.buffer=buffer;
          birthdaySource.connect(bus);
          birthdaySource.start();
          return;
        }
      }
    }
    const file=new Audio(src);media=file;file.loop=index!==4;
    if(bus) ctx.createMediaElementSource(file).connect(bus);
    file.play().catch(()=>{if(media===file){silence();sequence(index);}});
  }
  return {unlock,prepareBirthday,play,get enabled(){return enabled;},
    get birthdaySelected(){return current===4;},
    toggle(){enabled=!enabled;if(enabled)unlock();play(current);},
    hide(){suspended=true;silence();},
    show(){if(suspended){suspended=false;play(current);}}
  };
})();
