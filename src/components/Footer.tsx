import { Link } from 'react-router-dom';
import { BrandMark } from './BrandMark';

export function Footer() {
  return (
    <footer className="bg-[#1A140F] text-[#F5F0E6]">
      <div className="mx-auto max-w-[1320px] px-6 py-16 md:px-10 md:py-20">
        <div className="grid gap-12 md:grid-cols-[1.4fr_1fr_1fr_1fr]">
          <div>
            <BrandMark tone="light" showDomain />
            <p className="mt-5 max-w-[330px] text-[0.92rem] leading-[1.68] text-[#F5F0E6]/68">
              A sustainability registration, Green Points, and tree-tracking portal connecting
              everyday household habits with agroforestry at Earthly Farmlands in Tamil Nadu.
            </p>
            <p className="mt-4 font-mono text-[0.76rem] text-[#F5F0E6]/48">
              11.1271° N, 78.6569° E · Tamil Nadu, India
            </p>
          </div>

          <div>
            <h3 className="text-[0.78rem] font-mono uppercase tracking-[0.16em] text-[#F5F0E6]/48">
              Portal
            </h3>
            <ul className="mt-4 space-y-2.5 text-[0.92rem] text-[#F5F0E6]/78">
              <li>
                <Link to="/register" className="hover:text-[#F5F0E6] transition-colors">
                  Register a pack
                </Link>
              </li>
              <li>
                <Link to="/login" className="hover:text-[#F5F0E6] transition-colors">
                  WhatsApp sign in
                </Link>
              </li>
              <li>
                <Link to="/dashboard" className="hover:text-[#F5F0E6] transition-colors">
                  Growth dashboard
                </Link>
              </li>
              <li>
                <Link to="/q/E8K2M9X4P1" className="hover:text-[#F5F0E6] transition-colors">
                  Test QR entry flow
                </Link>
              </li>
            </ul>
          </div>

          <div>
            <h3 className="text-[0.78rem] font-mono uppercase tracking-[0.16em] text-[#F5F0E6]/48">
              Operations
            </h3>
            <ul className="mt-4 space-y-2.5 text-[0.92rem] text-[#F5F0E6]/78">
              <li>
                <Link to="/admin" className="hover:text-[#F5F0E6] transition-colors">
                  Internal /admin portal
                </Link>
              </li>
              <li className="text-[#F5F0E6]/58">Single-use QR verification</li>
              <li className="text-[#F5F0E6]/58">GPS photo field logs</li>
              <li className="text-[#F5F0E6]/58">No external storefront</li>
            </ul>
          </div>

          <div>
            <h3 className="text-[0.78rem] font-mono uppercase tracking-[0.16em] text-[#F5F0E6]/48">
              Privacy &amp; Compliance
            </h3>
            <p className="mt-4 text-[0.86rem] leading-[1.65] text-[#F5F0E6]/62">
              Aligned with India's DPDP Act. We collect only your name, WhatsApp-active number,
              and optional Instagram handle, with explicit consent logging (terms v1.0_2027).
            </p>
          </div>
        </div>

        <div className="mt-14 flex flex-col gap-3 border-t border-[#F5F0E6]/10 pt-7 text-[0.82rem] text-[#F5F0E6]/48 sm:flex-row sm:items-center sm:justify-between">
          <p>Earthly · Dedicated sustainability registration and tree-tracking portal.</p>
          <p className="font-mono text-[0.76rem]">goearthlygreen.com</p>
        </div>
      </div>
    </footer>
  );
}
