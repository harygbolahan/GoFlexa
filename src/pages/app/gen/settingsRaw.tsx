import { I_2009b7a, I_976b4df } from "@/components/icons/gen"

export function settingsRaw() {
  return (
    <>
      <main className="min-h-screen bg-background pt-14 lg:bg-secondary lg:pt-16">
        <div>
          <div className="acct-wrap py-5 md:py-10 2xl:py-12">
            <h2 className="title">Account settings</h2>
            <div className="mt-2 min-h-[80dvh] rounded bg-background py-3 md:mt-4 md:px-10 md:py-6 lg:mt-5 2xl:mt-6">
              <div className="mx-auto md:w-[95%]">
                <div className="no-scrollbar flex justify-stretch gap-1 overflow-x-auto border-b-border sm:gap-2 md:gap-8">
                  <button
                    className="relative w-full px-4 py-2 text-xs font-medium text-primary transition md:text-sm"
                    style={{ WebkitTapHighlightColor: "transparent" }}
                  >
                    <span
                      className="absolute inset-0 z-10 border-b border-b-primary md:border-b-2"
                      style={{ opacity: "1" }}
                    ></span>
                    Profile
                  </button>
                  <button
                    className="relative w-full px-4 py-2 text-xs font-medium text-muted-foreground transition hover:text-primary md:text-sm"
                    style={{ WebkitTapHighlightColor: "transparent" }}
                  >
                    Security
                  </button>
                  <button
                    className="relative w-full px-4 py-2 text-xs font-medium text-muted-foreground transition hover:text-primary md:text-sm"
                    style={{ WebkitTapHighlightColor: "transparent" }}
                  >
                    Notifications
                  </button>
                </div>
                <div
                  className="w-full py-2 md:py-4"
                  style={{ opacity: "1", transform: "none" }}
                >
                  <form className="w-full space-y-4 md:py-4 lg:space-y-5 2xl:space-y-6 2xl:py-5">
                    <div className="flex flex-col justify-between gap-3 md:flex-row">
                      <div className="space-y-1 text-secondary-foreground">
                        <h3 className="font-semibold">Personal Information</h3>
                        <p className="text-sm text-muted-foreground">
                          Make adjustments to your personal <br /> information
                          and save them.
                        </p>
                      </div>
                      <div className="w-full space-y-3 md:w-[40%]">
                        <div className="">
                          <div className="flex h-11 w-full min-w-[200px] items-center rounded border border-border bg-border-light px-3 py-2.5 font-sans text-base font-normal text-foreground/50 select-none 2xl:h-12 2xl:px-4 2xl:text-lg">
                            Mubarak Oyekanmi
                          </div>
                          <p className="text-xs text-muted-foreground">
                            You can update your name after 7 days
                          </p>
                        </div>
                        <div className="flex h-11 w-full min-w-[200px] items-center rounded border border-border bg-border-light px-3 py-2.5 font-sans text-base font-normal text-foreground/50 select-none 2xl:h-12 2xl:px-4 2xl:text-lg">
                          harygbolahan@gmail.com
                        </div>
                        <div className="react-tel-input">
                          <input
                            className="form-control h-11 !w-full hover:!border-border focus:!border-2 focus:!border-primary focus:!outline-none focus-visible:!ring-0 2xl:h-12"
                            placeholder="Phone Number"
                            type="tel"
                            name="phoneNumber"
                            defaultValue="+234"
                          />
                          <div className="flag-dropdown">
                            <div
                              className="selected-flag"
                              title="Nigeria: + 234"
                              tabIndex={0}
                              role="button"
                              aria-haspopup="listbox"
                            >
                              <div className="flag ng">
                                <div className="arrow"></div>
                              </div>
                            </div>
                          </div>
                        </div>
                      </div>
                    </div>
                    <div className="border border-border-light"></div>
                    <div className="flex flex-col justify-between gap-3 md:flex-row">
                      <div className="space-y-1 text-secondary-foreground">
                        <h3 className="font-semibold">Avatar</h3>
                        <p className="text-sm text-muted-foreground">
                          Select a nice picture of yourself.
                        </p>
                      </div>
                      <div className="flex w-full items-center justify-between gap-4 md:w-[40%]">
                        <img
                          alt="profile"
                          width="400"
                          height="400"
                          className="size-20 rounded-full object-cover"
                          src="/assets/demo-user.png"
                        />
                        <div className="">
                          <input
                            type="file"
                            name=""
                            id="file"
                            className="hidden"
                          />
                          <div className="false rounded border border-dashed border-border">
                            <div className="max-w-[280px] overflow-hidden">
                              <span className="ant-upload-wrapper css-11d3xjx">
                                <div className="css-11d3xjx ant-upload ant-upload-drag">
                                  <span
                                    tabIndex={0}
                                    className="ant-upload ant-upload-btn"
                                    role="button"
                                  >
                                    <input
                                      name="image"
                                      type="file"
                                      style={{ display: "none" }}
                                    />
                                    <div className="ant-upload-drag-container">
                                      <div className="b flex cursor-pointer flex-col items-center justify-center gap-2 rounded px-3 py-3 text-center hover:bg-muted">
                                        <img
                                          alt=""
                                          width="30"
                                          height="30"
                                          className="rounded-full object-cover"
                                          src="/assets/icons/gallry.png"
                                        />
                                        <h2 className="text-xs font-light text-muted-foreground">
                                          <span className="font-medium text-foreground">
                                            Click to replace
                                          </span>{" "}
                                          or drag and drop <br />
                                          SVG, PNG, JPG or GIF (max 800 x 400px)
                                        </h2>
                                      </div>
                                    </div>
                                  </span>
                                </div>
                                <div className="ant-upload-list ant-upload-list-text"></div>
                              </span>
                            </div>
                          </div>
                        </div>
                      </div>
                    </div>
                    <div className="border border-border-light"></div>
                    <div className="flex flex-col justify-between gap-3 md:flex-row">
                      <div className="space-y-1 text-secondary-foreground">
                        <h3 className="font-semibold">
                          Additional Information
                        </h3>
                        <p className="text-sm text-muted-foreground">
                          Verify your Identity
                        </p>
                      </div>
                      <div className="w-full space-y-3 md:w-[40%]">
                        <div className="grid grid-cols-2 gap-2">
                          <div className="text-textDark">
                            <div
                              className="ant-select ant-select-lg ant-select-outlined my-select css-11d3xjx ant-select-single ant-select-show-arrow capitalize"
                              style={{ width: "100%" }}
                            >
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
                                  <span className="ant-select-selection-placeholder">
                                    Country of residence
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
                          <div className="text-textDark">
                            <div
                              className="ant-select ant-select-lg ant-select-outlined my-select css-11d3xjx ant-select-single ant-select-show-arrow capitalize"
                              style={{ width: "100%" }}
                            >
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
                                      aria-owns="rc_select_1_list"
                                      aria-autocomplete="list"
                                      aria-controls="rc_select_1_list"
                                      readOnly
                                      defaultValue=""
                                      id="rc_select_1"
                                      style={{ opacity: "0" }}
                                    />
                                  </span>
                                  <span className="ant-select-selection-placeholder">
                                    Select State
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
                        </div>
                        <div className="text-textDark">
                          <div
                            className="ant-select ant-select-lg ant-select-outlined my-select css-11d3xjx ant-select-single ant-select-show-arrow capitalize"
                            style={{ width: "100%" }}
                          >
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
                                    aria-owns="rc_select_2_list"
                                    aria-autocomplete="list"
                                    aria-controls="rc_select_2_list"
                                    readOnly
                                    defaultValue=""
                                    id="rc_select_2"
                                    style={{ opacity: "0" }}
                                  />
                                </span>
                                <span className="ant-select-selection-placeholder">
                                  Select City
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
                        <div className="flex w-full min-w-[200px] flex-col gap-1.5">
                          <label className="text-sm font-medium text-secondary-foreground md:text-base">
                            User address
                          </label>
                          <div className="relative">
                            <input
                              type="text"
                              className="focus:shadow-outline block w-full appearance-none rounded-xl border-2 border-border bg-background px-2 py-2 leading-normal focus:border-primary focus:outline-none disabled:cursor-not-allowed disabled:opacity-50 md:py-2 2xl:rounded-2xl 2xl:border-[2.5px] 2xl:px-3"
                              name="address"
                              placeholder="Type your address here"
                            />
                          </div>
                        </div>
                        <div className="text-textDark">
                          <label
                            className="block text-sm md:pb-1 lg:text-base"
                            htmlFor="dateOfBirth"
                          ></label>
                          <div className="ant-picker ant-picker-large ant-picker-outlined css-11d3xjx my-date-picker h-11 w-full">
                            <div className="ant-picker-input">
                              <input
                                aria-invalid="false"
                                autoComplete="off"
                                name="dateOfBirth"
                                placeholder="Date of birth (DD/MM/YY)"
                                defaultValue=""
                              />
                              <span className="ant-picker-suffix">
                                <span
                                  role="img"
                                  aria-label="calendar"
                                  className="anticon anticon-calendar"
                                >
                                  <I_976b4df />
                                </span>
                              </span>
                            </div>
                          </div>
                        </div>
                      </div>
                    </div>
                    <div className="border border-border-light"></div>
                    <div className="flex items-center justify-end">
                      <button type="submit" className="appBtn mb-10 md:mb-0">
                        Save & Proceed
                      </button>
                    </div>
                  </form>
                </div>
              </div>
            </div>
          </div>
        </div>
      </main>
    </>
  )
}
