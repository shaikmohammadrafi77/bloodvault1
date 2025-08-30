import { Heart, Facebook, Twitter, Instagram, Linkedin } from "lucide-react";
import { Link } from "wouter";

export default function Footer() {
  return (
    <footer className="bg-foreground text-background py-16">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="grid grid-cols-1 md:grid-cols-4 gap-8">
          <div className="md:col-span-2">
            <div className="flex items-center space-x-3 mb-4">
              <div className="w-10 h-10 bg-primary rounded-lg flex items-center justify-center">
                <Heart className="text-primary-foreground" size={20} />
              </div>
              <div>
                <h3 className="text-xl font-bold">LifeConnect</h3>
                <p className="text-sm text-background/70">Saving Lives Together</p>
              </div>
            </div>
            <p className="text-background/80 mb-6 max-w-md">
              Our mission is to bridge the gap between donors and patients, ensuring no life is lost due to lack of resources.
            </p>
            <div className="flex space-x-4">
              <a href="#" className="text-background/70 hover:text-background transition-colors" data-testid="link-facebook">
                <Facebook size={20} />
              </a>
              <a href="#" className="text-background/70 hover:text-background transition-colors" data-testid="link-twitter">
                <Twitter size={20} />
              </a>
              <a href="#" className="text-background/70 hover:text-background transition-colors" data-testid="link-instagram">
                <Instagram size={20} />
              </a>
              <a href="#" className="text-background/70 hover:text-background transition-colors" data-testid="link-linkedin">
                <Linkedin size={20} />
              </a>
            </div>
          </div>
          
          <div>
            <h4 className="font-semibold text-background mb-4">Quick Links</h4>
            <ul className="space-y-2">
              <li><Link href="/" className="text-background/70 hover:text-background transition-colors">Find Donors</Link></li>
              <li><Link href="/donor-registration" className="text-background/70 hover:text-background transition-colors">Register as Donor</Link></li>
              <li><Link href="/emergency" className="text-background/70 hover:text-background transition-colors">Emergency Protocol</Link></li>
              <li><a href="#" className="text-background/70 hover:text-background transition-colors">Success Stories</a></li>
            </ul>
          </div>
          
          <div>
            <h4 className="font-semibold text-background mb-4">Support</h4>
            <ul className="space-y-2">
              <li><a href="#" className="text-background/70 hover:text-background transition-colors">Help Center</a></li>
              <li><a href="#" className="text-background/70 hover:text-background transition-colors">Medical Guidelines</a></li>
              <li><a href="#" className="text-background/70 hover:text-background transition-colors">Privacy Policy</a></li>
              <li><a href="#" className="text-background/70 hover:text-background transition-colors">Terms of Service</a></li>
            </ul>
          </div>
        </div>
        
        <div className="border-t border-background/20 mt-12 pt-8 flex flex-col md:flex-row justify-between items-center">
          <p className="text-background/70 text-sm">© 2024 LifeConnect. All rights reserved.</p>
          <div className="flex items-center space-x-6 mt-4 md:mt-0">
            <span className="text-background/70 text-sm">24/7 Emergency Hotline:</span>
            <a href="tel:+1-800-543-3911" className="text-background font-semibold" data-testid="link-emergency-hotline">
              1-800-LIFE-911
            </a>
          </div>
        </div>
      </div>
    </footer>
  );
}
