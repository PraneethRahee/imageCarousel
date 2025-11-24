import React, { useEffect } from 'react'
import gsap from 'gsap'
import {SplitText} from 'gsap/SplitText'

gsap.registerPlugin(SplitText);

const Navbar = () => {

  useEffect(() => {
    let cleanupFunctions = [];

    const initScript = () => {
      const slideData = [ 
        {title:"Wind Stance",images:'/images/wind-stance.jpg'},
        {title:"Calm Focus",images:'/images/calm-focus.jpg'}, 
        {title:"Red Profile",images:'/images/red-profile.jpg'},
        {title:"Warm Casual",images:'/images/warm-casual.jpg'},
        {title:"Soft Gaze",images:'/images/soft-gaze.jpg'}, 
      ]

      const container=document.querySelector('.container');
      const slider=document.querySelector('.slider');

      if (!container || !slider) {
        setTimeout(initScript, 100);
        return;
      }

    let frontSlideIndex=0;
    let isSliderAnimating=false;

    function initializeSlider(){
      slideData.forEach((slide)=>{
        const slideElement=document.createElement('div');
        slideElement.className='slide';
        slideElement.innerHTML=`
          <img src="${slide.images}" alt="${slide.title}" class="slide-image">
          <h1 class="slide-title">${slide.title}</h1>
        `;
        slider.appendChild(slideElement);
      });

      let slides=document.querySelectorAll('.slide');

      slides.forEach((slide)=>{
        const title = slide.querySelector('.slide-title');
        new SplitText(title,{
          type:'words',
          mask:"words"
        })
      })

      slides.forEach((slide,i)=>{
        gsap.set(slide,{
          y:-15+15*i+"%",
          z:15*i,
          opacity:1,
        })
      })
    }

    function handleScrollDown(){
      let slides=document.querySelectorAll('.slide');
      let firstSlide=slides[0];

      frontSlideIndex=(frontSlideIndex+1)%slideData.length;

      let newBackIndex=(frontSlideIndex+4)%slideData.length;
      let nextSlideData=slideData[newBackIndex];

      let newSlide=document.createElement('div');

      newSlide.className='slide';
      newSlide.innerHTML=`
      <img src="${nextSlideData.images}" alt="${nextSlideData.title}" class="slide-image">
      <h1 class="slide-title">${nextSlideData.title}</h1>
      `;

      let newTitle=newSlide.querySelector('.slide-title');
      let newSplit=new SplitText(newTitle,{
        type:'words',
        mask:"words"
      });
      
      gsap.set(newSplit.words,{
        yPercent:100,
      });

      slider.appendChild(newSlide);

      gsap.set(newSlide,{
        y:-15 + 15 * 5 +"%",
        z:15*5,
        opacity:0,
      })

      let allSlides=document.querySelectorAll('.slide');

      allSlides.forEach((slide,i)=>{
        let targetPosition=i-1;

        gsap.to(slide,{
          y: -15 + 15 * targetPosition +"%",
          z:15 * targetPosition,
          opacity:targetPosition < 0 ? 0 : 1,
          duration:1,
          ease:"power3.inOut",
          onComplete:()=>{
            if(i===0){
              firstSlide.remove();
              isSliderAnimating=false;
            }
          }
        })
      })

      gsap.to(newSplit.words,{
        yPercent:0,
        duration:0.75,
        ease:"power4.out",
        stagger:0.15,
        delay:0.5,
      })
    }

    function handleScrollUp(){
      let slides=document.querySelectorAll('.slide');
      let lastSlide=slides[slides.length-1];

      frontSlideIndex=(frontSlideIndex-1+slideData.length)%slideData.length;
      let prevSlideData = slideData[frontSlideIndex];

      let newSlide=document.createElement('div');
      newSlide.className='slide';
      newSlide.innerHTML=`
      <img src="${prevSlideData.images}" alt="${prevSlideData.title}" class="slide-image">
      <h1 class="slide-title">${prevSlideData.title}</h1>
      `;

      let newTitle=newSlide.querySelector('.slide-title');
      let newSplit = new SplitText(newTitle,{
        type:'words',
        mask:"words"
      });

      gsap.set(newSplit.words,{
        yPercent:100,
      });

      slider.prepend(newSlide);

      gsap.set(newSlide,{
        y:- 15 + 15 * -1 +"%",
        z:15 * -1,
        opacity:0
      })

      let slideQueue = Array.from(slider.querySelectorAll('.slide'));

      slideQueue.forEach((slide,i)=>{
        let targetPosition=i;
        gsap.to(slide,{
          y:+15 +15 * targetPosition +"%",
          z:15 * targetPosition,
          opacity:targetPosition>4 ? 0 : 1,
          duration:1,
          ease:"power3.inOut",
          onComplete:()=>{
            if(i===slideQueue.length-1){
              lastSlide.remove();
              isSliderAnimating=false;
            }
          }
        })
      })

      gsap.to(newSplit.words,{
        yPercent:0,
        duration:0.75,
        ease:"power4.out",
        stagger:0.15,
        delay:0.5,
      })
    }

    function handleSlideChange(direction="down"){
      if(isSliderAnimating) return;
      isSliderAnimating=true;

      if(direction==="down"){
        handleScrollUp();
      }
      else{
        handleScrollDown();
      }
    }

    initializeSlider();

    let wheelAccumulator=0;
    const wheelThreshold=100;
    let isWheelActive=false;

    const handleWheel = function(e){
      e.preventDefault();

      if(isSliderAnimating || isWheelActive) return;

      wheelAccumulator+=Math.abs(e.deltaY);

      if(wheelAccumulator>=wheelThreshold){
        isWheelActive=true;
        wheelAccumulator=0;

        const direction=e.deltaY>0 ? "down" : "up";

        handleSlideChange(direction);

        setTimeout(()=>{
          isWheelActive=false;
        },1200);
      }
    };

    container.addEventListener("wheel", handleWheel, {passive:false});

    let touchStartY=0;
    let touchStartX=0;
    let isTouchActive=false;
    const touchThreshold=50;

    const handleTouchStart = function(e){
      e.preventDefault();
      if(isSliderAnimating||isTouchActive) return;

      touchStartY=e.touches[0].clientY;
      touchStartX=e.touches[0].clientX;
    };

    const handleTouchEnd = function(e){
      e.preventDefault();
      if(isSliderAnimating|| isTouchActive) return;

      const touchEndY=e.changedTouches[0].clientY;
      const touchEndX=e.changedTouches[0].clientX;

      const deltaY=touchStartY-touchEndY;
      const deltaX=Math.abs(touchStartX-touchEndX);

      if(Math.abs(deltaY)>deltaX && Math.abs(deltaY)>touchThreshold){
        isTouchActive=true;

        const direction=deltaY>0 ? "down" : "up";

        handleSlideChange(direction);

        setTimeout(()=>{
          isTouchActive=false;
        },1200);
      }
    };

      container.addEventListener("touchstart", handleTouchStart, {passive:true});
      container.addEventListener("touchend", handleTouchEnd, {passive:true});

      cleanupFunctions.push(() => {
        container.removeEventListener("wheel", handleWheel);
        container.removeEventListener("touchstart", handleTouchStart);
        container.removeEventListener("touchend", handleTouchEnd);
      });
    };

    const timeoutId = setTimeout(initScript, 50);

    return () => {
      clearTimeout(timeoutId);
      cleanupFunctions.forEach(cleanup => cleanup());
    };
  }, []);

  const htmlContent = `
    <nav>
      <div class="nav-logo">
        <a href='#'>Home</a>
      </div>
      <div class="nav-links">
        <a href='#'>Lookbook</a>
        <a href='#'>Potrait Series</a>
        <a href='#'>Studio Journals</a>
        <a href='#'>Contacts</a>
      </div>
      <div class="nav-cta">
        <a href='#'>New One</a>
      </div>
    </nav>
    <footer>
      <p>© 2025 Stacklayers. All rights reserved.</p>
      <p>Proudly created by <a href='https://www.instagram.com/your_username' target='_blank' rel='noopener noreferrer'>Your Name</a></p>
    </footer>
    <div class="container">
      <div class="slider"></div>
    </div>
  `;

  return (
    <div dangerouslySetInnerHTML={{ __html: htmlContent }} />
  )
}

export default Navbar
