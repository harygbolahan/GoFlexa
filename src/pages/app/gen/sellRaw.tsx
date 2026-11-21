import {
  I_0702aeb,
  I_2009b7a,
  I_3ba75ad,
  I_518800b,
  I_a1d2aba,
  I_fceae9d,
} from "@/components/icons/gen"

export function sellRaw() {
  return (
    <>
      <main className="min-h-screen bg-background pt-14 lg:bg-secondary lg:pt-16">
        <div>
          <div className="acct-wrap mb-20 py-5 md:mb-auto md:py-10 2xl:py-12">
            <div className="flex flex-col justify-between gap-1 md:flex-row">
              <div className="">
                <h2 className="title">Become a merchant </h2>
                <p className="text-xs text-muted-foreground md:text-sm">
                  {" "}
                  A one-time payment is required to complete your merchant
                  registration.
                </p>
              </div>
              <div className="flex flex-col items-center justify-end gap-1 text-border">
                <div className="flex items-center">
                  <div className="flex size-12 items-center justify-center rounded-full bg-background p-2">
                    <I_518800b className="text-2xl text-primary" />
                  </div>
                  <div className="w-12 border border-primary md:w-20"></div>
                  <div className="flex size-12 items-center justify-center rounded-full bg-background p-2">
                    <I_0702aeb className="false text-2xl" />
                  </div>
                  <div className="false false w-12 border border-dashed border-border md:w-20"></div>
                  <div className="flex size-12 items-center justify-center rounded-full bg-background p-2">
                    <I_3ba75ad className="false text-2xl text-muted-foreground" />
                  </div>
                  <div className="false false w-12 border border-dashed border-border md:w-20"></div>
                  <div className="flex size-12 items-center justify-center rounded-full bg-background p-2">
                    <I_a1d2aba className="false text-2xl text-muted-foreground" />
                  </div>
                </div>
                <div className="flex items-center justify-between text-xs font-medium md:gap-6 md:text-sm">
                  <p className="false min-w-[80px] text-primary">
                    Make Payment
                  </p>
                  <p className="false false ml-4 min-w-20 text-center md:min-w-24">
                    Add account
                  </p>
                  <p className="false false mx-2 min-w-16 text-end md:min-w-24">
                    Credentials
                  </p>
                  <p className="false false min-w-16 text-end md:min-w-24 md:pr-4">
                    Review
                  </p>
                </div>
              </div>
            </div>
            <div
              className="pt-2 md:pt-4 lg:pt-5 2xl:pt-6"
              style={{ opacity: "1", transform: "none" }}
            >
              <div className="flex min-h-[60vh] w-full flex-col items-center justify-center rounded-2xl bg-background md:min-h-[80dvh]">
                <h3 className="text-xl font-bold md:text-3xl">
                  Make A One Time Payment
                </h3>
                <div className="mx-auto space-y-6 py-6 md:w-[45%]">
                  <div className="flex cursor-pointer gap-5 rounded-lg border border-primary p-4 hover:bg-primary/5 md:p-6">
                    <img
                      alt="bank payment"
                      width="32"
                      height="32"
                      className="size-8"
                      src="/assets/icons/card-receive.png"
                    />
                    <div className="w-full space-y-1">
                      <h3 className="font-bold text-foreground">
                        Bank / Card Payment
                      </h3>
                      <p className="text-sm text-muted-foreground">
                        Make deposit using either your card or transfer to our
                        local bank
                      </p>
                      <div className="w-full pt-2">
                        <div className="ant-select ant-select-outlined css-11d3xjx ant-select-single ant-select-show-arrow w-full">
                          <div className="ant-select-selector">
                            <span className="ant-select-selection-wrap">
                              <span className="ant-select-selection-search">
                                <input
                                  type="search"
                                  autoComplete="off"
                                  className="ant-select-selection-search-input"
                                  role="combobox"
                                  aria-expanded="false"
                                  aria-haspopup="listbox"
                                  aria-owns="rc_select_0_list"
                                  aria-autocomplete="list"
                                  aria-controls="rc_select_0_list"
                                  readOnly
                                  defaultValue=""
                                  id="rc_select_0"
                                  style={{ opacity: "0" }}
                                />
                              </span>
                              <span
                                className="ant-select-selection-item"
                                title="🇳🇬 NGN - Nigerian Naira"
                              >
                                🇳🇬 NGN - Nigerian Naira
                              </span>
                            </span>
                          </div>
                          <span
                            className="ant-select-arrow"
                            aria-hidden="true"
                            style={{ userSelect: "none" }}
                          >
                            <span
                              role="img"
                              aria-label="down"
                              className="anticon anticon-down ant-select-suffix"
                            >
                              <I_2009b7a />
                            </span>
                          </span>
                        </div>
                      </div>
                      <div className="w-full pt-2">
                        <p className="text-sm text-muted-foreground">
                          <strong>Amount to pay:</strong>{" "}
                          <span className="font-semibold text-primary">
                            ₦ 158,784.12
                          </span>
                        </p>
                      </div>
                    </div>
                  </div>
                  <button className="flex w-full gap-5 rounded-lg border border-border p-4 text-left transition-all">
                    <img
                      alt="crypto payment"
                      width="32"
                      height="32"
                      className="size-8"
                      src="/assets/icons/doller-recive.png"
                    />
                    <div className="space-y-1">
                      <h3 className="font-bold text-foreground">
                        Crypto Deposit
                      </h3>
                      <p className="text-sm text-muted-foreground">
                        Fund your wallet with popular cryptocurrencies like
                        USDT, ETH, BNB, SOL and more.
                      </p>
                    </div>
                  </button>
                  <div className="flex cursor-pointer gap-5 rounded-lg border border-border p-4 hover:bg-primary/5 md:p-6">
                    <I_fceae9d className="text-2xl" />
                    <div className="space-y-1">
                      <h3 className="font-bold text-foreground">
                        GoFlexa Wallet
                      </h3>
                      <p className="text-sm text-muted-foreground">
                        Make payment using your GoFlexa account Balance
                      </p>
                    </div>
                  </div>
                </div>
                <button className="appBtn">Pay ₦ 158,784.12</button>
              </div>
            </div>
          </div>
        </div>
      </main>
    </>
  )
}
