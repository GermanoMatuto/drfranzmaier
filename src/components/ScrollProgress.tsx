import {motion,useScroll} from 'motion/react'
export function ScrollProgress(){
 const {scrollYProgress}=useScroll()
 return <motion.div aria-hidden="true" className="reading-progress" style={{scaleX:scrollYProgress}}/>
}