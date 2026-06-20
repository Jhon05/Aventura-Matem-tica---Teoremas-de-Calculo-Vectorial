(function(){
  function findAPI(win){
    let attempts=0;
    while(win && attempts<12){
      if(win.API) return win.API;
      attempts++;
      win = win.parent && win.parent !== win ? win.parent : null;
    }
    try{ if(window.opener && window.opener.API) return window.opener.API; }catch(e){}
    return null;
  }
  const api = findAPI(window);
  window.SCORM = {
    api,
    initialized:false,
    init(){
      if(!api || this.initialized) return false;
      try{
        const ok = api.LMSInitialize("");
        this.initialized = String(ok).toLowerCase() === 'true';
        if(this.initialized){
          api.LMSSetValue('cmi.core.lesson_status','incomplete');
          api.LMSCommit('');
        }
        return this.initialized;
      }catch(e){return false;}
    },
    setScore(score,max=5){
      if(!api || !this.initialized) return;
      const pct = Math.max(0,Math.min(100,Math.round((score/max)*100)));
      try{
        api.LMSSetValue('cmi.core.score.raw', String(pct));
        api.LMSSetValue('cmi.core.score.min','0');
        api.LMSSetValue('cmi.core.score.max','100');
        api.LMSCommit('');
      }catch(e){}
    },
    finish(score,passed){
      if(!api || !this.initialized) return;
      try{
        this.setScore(score,5);
        api.LMSSetValue('cmi.core.lesson_status', passed ? 'passed' : 'failed');
        api.LMSCommit('');
        api.LMSFinish('');
      }catch(e){}
    }
  };
})();
