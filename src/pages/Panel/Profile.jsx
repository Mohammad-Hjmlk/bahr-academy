
import { useState, useEffect } from "react";
import { useTranslation } from "react-i18next";
import { useFormik } from "formik";
import { updateProfile, getProfile, uploadProfileImage, selectProfileImage } from "../../api/panel.js";
import { BASE_URL } from "../../api/client.js";
import { getUser } from "../../shared/account.js";
import { authButton } from "../../styles/buttons.js";
import { panelInput } from "../../styles/inputs.js";
import Location from "./components/Location.jsx";
import { success } from "../../shared/components/feedback.jsx";

const Profile = () => {
  const { t } = useTranslation("panel");
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState("");
  const [profImg, setProfImg] = useState("");
  const [selectedImage, setSelectedImage] = useState(null);

  const email = getUser()?.email || "";

  const formik = useFormik({
    initialValues: { fName: "", lName: "", birthDay: "", latitude: "", longitude: "" },
    onSubmit: async (values) => {
      setLoading(true);
      setError("");

      try {
        await updateProfile(values.fName, values.lName, values.birthDay, values.latitude, values.longitude);
        success();
      } catch (err) {
        setError(err.message);
      } finally {
        setLoading(false);
      }
    },
  });

  useEffect(() => {
    getProfile()
      .then((data) => {
        setProfImg(data.currentPictureAddress?.replace("http://87.107.5.212:3001", BASE_URL));

        formik.setValues({
          fName: data.fName || "",
          lName: data.lName || "",
          birthDay: data.birthDay ? data.birthDay.slice(0, 10) : "",
          latitude: data.latitude || "",
          longitude: data.longitude || "",
        });
      })
      .catch((err) => setError(err.message));
  }, []);

  const imgUpload = async (image) => {
    setLoading(true);
    setError("");

    try {
      await uploadProfileImage(image);

      const data = await getProfile();
      await selectProfileImage(data.userPicture[data.userPicture.length - 1].id);

      const updated = await getProfile();
      setProfImg(updated.currentPictureAddress?.replace("http://87.107.5.212:3001", BASE_URL));
      setSelectedImage(null);
    } catch (err) {
      setError(err.message);
    } finally {
      setLoading(false);
    }
  };

  const fields = [
    { name: "fName", key: "firstName" },
    { name: "lName", key: "lastName" },
    { name: "birthDay", key: "birthDay", type: "date" },
  ];

  return (
    <div className="flex-1 flex flex-col items-center justify-center gap-(--space-5) px-[64px] py-(--space-6) rounded-(--radius-lg) bg-(color:--color-bg-soft) shadow-(--shadow-soft) max-[700px]:px-(--space-3)">
      <div className="relative flex flex-col items-center gap-(--space-3)">
        <img
          src={selectedImage ? URL.createObjectURL(selectedImage) : profImg || undefined}
          className="size-[clamp(80px,12vh,112px)] rounded-full border-[5px] border-(color:--color-primary) object-cover"
        />

        <label htmlFor="profileImg" className="absolute top-15 right-10 cursor-pointer">
          <img src="/picture/Group 237952.svg" />
        </label>

        <input
          id="profileImg"
          type="file"
          accept="image/*"
          hidden
          onChange={(e) => {
            const image = e.target.files[0];

            if (image) {
              setSelectedImage(image);
              imgUpload(image);
            }

            e.target.value = "";
          }}
        />
      </div>

      <form onSubmit={formik.handleSubmit} className="w-full flex flex-col items-center gap-(--space-5)">
        <div className="w-full max-w-[768px] grid grid-cols-[repeat(2,minmax(0,288px))] justify-between gap-y-5 max-[700px]:grid-cols-1">
          {fields.map((field) => (
            <div key={field.name} className="flex flex-col gap-(--space-3)">
              <p className="text-(color:--color-text-primary) text-(length:--font-size-base) font-bold font-(family-name:--font-dana)">
                {t(`profile.${field.key}`)}
              </p>
              <input
                type={field.type || "text"}
                {...formik.getFieldProps(field.name)}
                placeholder={t("profile.placeholder", { value: t(`profile.${field.key}`) })}
                className={panelInput}
              />
            </div>
          ))}

          <div className="flex flex-col gap-(--space-3)">
            <label>{t("profile.email")}</label>
            <input type="email" value={email} readOnly className={panelInput} />
          </div>
        </div>

        {error && <p className="w-full max-w-[768px] text-(color:--color-danger) text-(length:--font-size-sm)">{error}</p>}

        <Location
          lat={formik.values.latitude}
          lng={formik.values.longitude}
          onChange={(lat, lng) => {
            formik.setFieldValue("latitude", lat);
            formik.setFieldValue("longitude", lng);
          }}
        />

        <button type="submit" disabled={loading} className={`${authButton} disabled:opacity-60`}>
          {loading ? t("profile.sending") : t("profile.save")}
        </button>
      </form>
    </div>
  );
};

export default Profile;
