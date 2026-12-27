import { MyComposition } from "./Composition";
import { Hook2Composition } from "./hook2";
import { Hook3Composition } from "./hook3";
import { Hook4Composition } from "./hook4";
import { Hook5Composition } from "./hook5";
import { Hook6Composition } from "./hook6";
import { Hook7Composition } from "./hook7";
import { Hook8Composition } from "./hook8";
import { Hook9Composition } from "./hook9";
import { Hook10Composition, Hook10ShortComposition } from "./hook10";
import { Hook11Composition } from "./hook11";
import { Hook12Composition } from "./hook12";
import { Hook13Composition } from "./hook13";

export const RemotionRoot: React.FC = () => {
  return (
    <>
      <MyComposition />
      <Hook2Composition />
      <Hook3Composition />
      <Hook4Composition />
      <Hook5Composition />
      <Hook6Composition />
      <Hook7Composition />
      <Hook8Composition />
      <Hook9Composition />
      <Hook10Composition />
      <Hook10ShortComposition />
      <Hook11Composition />
      <Hook12Composition />
      <Hook13Composition />
    </>
  );
};
