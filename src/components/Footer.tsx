import { Link } from 'react-router-dom';
import { BrandMark } from './BrandMark';

export function Footer() {
  return (
    <footer className="on-dark bg-humus text-mist">
      <div className="mx-auto max-w-[1360px] px-5 pb-12 pt-14 sm:px-8 lg:px-10 md:pt-16">
        <div className="grid gap-12 md:grid-cols-[1.4fr_1fr_1fr_1fr]">
          <div>
            <BrandMark tone="light" showDomain />
            <p className="mt-5 max-w-[330px] text-[0.92rem] leading-[1.68] text-mist/72">
              A sustainability registration, Green Points, and tree-tracking portal connecting
              everyday household habits with agroforestry at Earthly Farmlands in Tamil Nadu.
            </p>
            <p className="mt-4 text-[0.9rem] text-mist/72">
              11.1271° N, 78.6569° E · Tamil Nadu, India
            </p>
          </div>

          <div>
            <h3 className="text-[1.05rem] text-mist">
              Portal
            </h3>
            <ul className="mt-4 space-y-2.5 text-[0.92rem] text-mist/90">
              <li>
                <Link to="/register" className="hover:text-shoot transition-colors">
                  Register a pack
                </Link>
              </li>
              <li>
                <Link to="/login" className="hover:text-shoot transition-colors">
                  WhatsApp sign in
                </Link>
              </li>
              <li>
                <Link to="/dashboard" className="hover:text-shoot transition-colors">
                  Growth dashboard
                </Link>
              </li>
              <li>
                <Link to="/q/E8K2M9X4P1" className="hover:text-shoot transition-colors">
                  Test QR entry flow
                </Link>
              </li>
            </ul>
          </div>

          <div>
            <h3 className="text-[1.05rem] text-mist">
              Operations
            </h3>
            <ul className="mt-4 space-y-2.5 text-[0.92rem] text-mist/90">
              <li>
                <Link to="/admin" className="hover:text-shoot transition-colors">
                  Internal /admin portal
                </Link>
              </li>
              <li className="text-mist/72">Single-use QR verification</li>
              <li className="text-mist/72">GPS photo field logs</li>
              <li className="text-mist/72">No external storefront</li>
            </ul>
          </div>

          <div>
            <h3 className="text-[1.05rem] text-mist">
              Privacy &amp; Compliance
            </h3>
            <p className="mt-4 text-[0.92rem] leading-[1.65] text-mist/72">
              Aligned with India's DPDP Act. We collect only your name, WhatsApp-active number,
              and optional Instagram handle, with explicit consent logging (terms v1.0_2027).
            </p>
          </div>
        </div>

        <div className="mt-14 flex flex-col gap-3 border-t border-mist/20 pt-7 text-[0.92rem] text-mist/72 sm:flex-row sm:items-center sm:justify-between">
          <p>Earthly · Dedicated sustainability registration and tree-tracking portal.</p>
          <p className="text-[0.9rem]">goearthlygreen.com</p>
        </div>
      </div>
    </footer>
  );
}
